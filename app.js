const state = {
  token: localStorage.getItem("aceNexusToken") || "",
  user: JSON.parse(localStorage.getItem("aceNexusUser") || "null"),
  records: [],
  subjects: [],
  dashboard: null
};

const elements = {
  loginForm: document.getElementById("login-form"),
  loginError: document.getElementById("login-error"),
  app: document.getElementById("app"),
  hero: document.querySelector(".hero"),
  roleBadge: document.getElementById("role-badge"),
  welcomeTitle: document.getElementById("welcome-title"),
  summaryCards: document.getElementById("summary-cards"),
  analytics: document.getElementById("analytics"),
  notifications: document.getElementById("notifications"),
  managementTools: document.getElementById("management-tools"),
  facultyTools: document.getElementById("faculty-tools"),
  resultsContainer: document.getElementById("results-container"),
  resultsTitle: document.getElementById("results-title"),
  resultsSubtitle: document.getElementById("results-subtitle"),
  exportButton: document.getElementById("export-button"),
  logoutButton: document.getElementById("logout-button"),
  printButton: document.getElementById("print-result"),
  filterForm: document.getElementById("filter-form"),
  studentForm: document.getElementById("student-form"),
  subjectForm: document.getElementById("subject-form"),
  studentCreatePanel: document.getElementById("student-create-panel"),
  subjectCreatePanel: document.getElementById("subject-create-panel"),
  resultsForm: document.getElementById("results-form"),
  resultStudentSelect: document.getElementById("result-student"),
  subjectMarkGrid: document.getElementById("subject-mark-grid")
};

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      ...(options.headers || {})
    }
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Something went wrong");
  return payload;
}

function saveAuth() {
  localStorage.setItem("aceNexusToken", state.token);
  localStorage.setItem("aceNexusUser", JSON.stringify(state.user));
}

function clearAuth() {
  state.token = "";
  state.user = null;
  localStorage.removeItem("aceNexusToken");
  localStorage.removeItem("aceNexusUser");
}

function formatDate(value) {
  if (!value) return "Not published";
  return new Date(value).toLocaleString();
}

function toCsv(records) {
  const rows = [["Student", "Roll Number", "Branch", "Semester", "GPA", "CGPA", "Status"]];
  records.forEach((record) => {
    rows.push([record.name, record.rollNumber, record.branch, String(record.semester), String(record.gpa ?? ""), String(record.cgpa ?? ""), record.status || ""]);
  });
  return rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function createSummaryCards(cards) {
  elements.summaryCards.innerHTML = cards.map((card) => `
    <article class="stat-card">
      <p>${card.label}</p>
      <strong>${card.value}</strong>
    </article>
  `).join("");
}

function renderAnalytics(analytics) {
  const branchEntries = Object.entries(analytics.branchCounts || {});
  const highest = Math.max(...branchEntries.map(([, value]) => value), 1);
  elements.analytics.innerHTML = `
    <article class="stat-card"><p>Published Results</p><strong>${analytics.publishedResults}</strong></article>
    <article class="stat-card"><p>Average GPA</p><strong>${analytics.averageGpa}</strong></article>
    <article class="stat-card"><p>Pass Rate</p><strong>${analytics.passRate}%</strong></article>
    <article class="stat-card"><p>Top Performer</p><strong>${analytics.topPerformer ? analytics.topPerformer.name : "Pending"}</strong></article>
    <article class="stat-card">
      <p>Branch Performance</p>
      <div class="chart-bars">
        ${branchEntries.length ? branchEntries.map(([branch, value]) => `
          <div class="bar-row">
            <span>${branch}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${(value / highest) * 100}%"></div></div>
          </div>
        `).join("") : "<p>No published records yet.</p>"}
      </div>
    </article>
  `;
}

function renderNotifications(items) {
  elements.notifications.innerHTML = items.length ? items.map((item) => `
    <article class="notification-item">
      <p>${item.message}</p>
      <small>${formatDate(item.timestamp)}</small>
    </article>
  `).join("") : `<div class="empty-state">No notifications available.</div>`;
}

function badgeClass(value) {
  return String(value).toLowerCase();
}

function renderResultCard(record) {
  return `
    <article class="result-card">
      <div class="result-card-head">
        <div>
          <h3>${record.name}</h3>
          <div class="meta-row">
            <span class="subject-pill">${record.rollNumber}</span>
            <span class="subject-pill">${record.branch}</span>
            <span class="subject-pill">Semester ${record.semester}</span>
          </div>
        </div>
        <span class="badge ${badgeClass(record.status)}">${record.status}</span>
      </div>
      <div class="result-highlights">
        <div class="highlight-box"><span>GPA</span><strong>${record.gpa ?? "-"}</strong></div>
        <div class="highlight-box"><span>CGPA</span><strong>${record.cgpa ?? "-"}</strong></div>
        <div class="highlight-box"><span>Total Marks</span><strong>${record.totalMarks ?? "-"}</strong></div>
        <div class="highlight-box"><span>Published</span><strong>${record.publishedAt ? new Date(record.publishedAt).toLocaleDateString() : "Pending"}</strong></div>
      </div>
      ${record.subjectEntries?.length ? `
        <div class="student-table">
          <table>
            <thead>
              <tr><th>Subject</th><th>Code</th><th>Credits</th><th>Marks</th><th>Grade</th><th>Faculty</th></tr>
            </thead>
            <tbody>
              ${record.subjectEntries.map((entry) => `
                <tr>
                  <td>${entry.subjectName}</td>
                  <td>${entry.subjectCode}</td>
                  <td>${entry.credits}</td>
                  <td>${entry.mark}</td>
                  <td>${entry.grade}</td>
                  <td>${entry.faculty}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : `<div class="empty-state">No marks have been published for this student yet.</div>`}
    </article>
  `;
}

function renderResults(records) {
  elements.resultsContainer.innerHTML = records.length ? records.map(renderResultCard).join("") : `<div class="empty-state">No results match the current filters.</div>`;
}

function populateResultForm() {
  elements.resultStudentSelect.innerHTML = state.records.map((record) => `<option value="${record.id}">${record.name} (${record.rollNumber})</option>`).join("");
  elements.subjectMarkGrid.innerHTML = state.subjects.map((subject) => `
    <label>
      ${subject.code} - ${subject.name}
      <input data-subject-id="${subject.id}" type="number" min="0" max="100" required />
    </label>
  `).join("");
}

async function loadStudentAndSubjectData(query = "") {
  const payload = await api(`/api/students${query}`);
  state.records = payload.students;
  state.subjects = payload.subjects;
  renderResults(state.records);
  if (state.user.role !== "student") populateResultForm();
}

async function loadDashboard(query = "") {
  const payload = await api(`/api/dashboard${query}`);
  state.dashboard = payload;
  renderAnalytics(payload.analytics);
  renderNotifications(payload.notifications);

  if (state.user.role === "student") {
    const record = payload.record ? [payload.record] : [];
    renderResults(record);
    elements.resultsTitle.textContent = "My Results";
    elements.resultsSubtitle.textContent = "Your semester result, grades, and GPA summary.";
    elements.printButton.hidden = false;
    createSummaryCards([
      { label: "Role", value: "Student" },
      { label: "Current GPA", value: payload.record?.gpa ?? "-" },
      { label: "Current Status", value: payload.record?.status ?? "Pending" },
      { label: "CGPA", value: payload.record?.cgpa ?? "-" }
    ]);
    return;
  }

  createSummaryCards([
    { label: "Role", value: state.user.role === "admin" ? "Admin" : "Faculty" },
    { label: "Total Students", value: payload.analytics.totalStudents },
    { label: "Published Results", value: payload.analytics.publishedResults },
    { label: "Pass Rate", value: `${payload.analytics.passRate}%` }
  ]);
}

function renderAppShell() {
  elements.roleBadge.textContent = `${state.user.role} dashboard`;
  elements.roleBadge.className = `eyebrow badge ${badgeClass(state.user.role)}`;
  elements.welcomeTitle.textContent = `Welcome back, ${state.user.name}`;

  const isStudent = state.user.role === "student";
  const isAdmin = state.user.role === "admin";
  elements.hero.hidden = true;
  elements.app.hidden = false;
  toggleSection(elements.managementTools, !isStudent);
  toggleSection(elements.facultyTools, !isStudent);
  toggleSection(elements.studentCreatePanel, isAdmin);
  toggleSection(elements.subjectCreatePanel, isAdmin);
  elements.exportButton.hidden = false;
}

function toggleSection(element, shouldShow) {
  element.hidden = !shouldShow;
  element.style.display = shouldShow ? "" : "none";
}

async function initializeDashboard() {
  renderAppShell();
  await loadDashboard();
  if (state.user.role !== "student") await loadStudentAndSubjectData();
}

elements.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  elements.loginError.hidden = true;
  try {
    const formData = new FormData(elements.loginForm);
    const payload = await api("/api/login", {
      method: "POST",
      body: JSON.stringify({ email: formData.get("email"), password: formData.get("password") })
    });
    state.token = payload.token;
    state.user = payload.user;
    saveAuth();
    await initializeDashboard();
  } catch (error) {
    elements.loginError.hidden = false;
    elements.loginError.textContent = error.message;
  }
});

elements.logoutButton.addEventListener("click", async () => {
  try {
    await api("/api/logout", { method: "POST", body: "{}" });
  } catch (error) {
    console.error(error);
  }
  clearAuth();
  window.location.reload();
});

elements.filterForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const params = new URLSearchParams();
  const rollNumber = document.getElementById("search-roll").value.trim();
  const semester = document.getElementById("search-semester").value.trim();
  const branch = document.getElementById("search-branch").value.trim();
  if (rollNumber) params.set("rollNumber", rollNumber);
  if (semester) params.set("semester", semester);
  if (branch) params.set("branch", branch);
  const query = params.toString() ? `?${params.toString()}` : "";
  await loadDashboard(query);
  await loadStudentAndSubjectData(query);
});

elements.studentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(elements.studentForm);
  await api("/api/students", {
    method: "POST",
    body: JSON.stringify({
      name: formData.get("name"),
      rollNumber: formData.get("rollNumber"),
      branch: formData.get("branch"),
      semester: Number(formData.get("semester")),
      previousCgpa: Number(formData.get("previousCgpa") || 0)
    })
  });
  elements.studentForm.reset();
  await loadDashboard();
  await loadStudentAndSubjectData();
});

elements.subjectForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(elements.subjectForm);
  await api("/api/subjects", {
    method: "POST",
    body: JSON.stringify({
      name: formData.get("name"),
      code: formData.get("code"),
      credits: Number(formData.get("credits"))
    })
  });
  elements.subjectForm.reset();
  await loadStudentAndSubjectData();
  await loadDashboard();
});

elements.resultsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const subjectMarks = Array.from(elements.subjectMarkGrid.querySelectorAll("input[data-subject-id]")).map((input) => ({
    subjectId: input.dataset.subjectId,
    mark: Number(input.value)
  }));
  await api("/api/results", {
    method: "POST",
    body: JSON.stringify({
      studentId: elements.resultStudentSelect.value,
      subjectMarks
    })
  });
  elements.resultsForm.reset();
  await loadDashboard();
  await loadStudentAndSubjectData();
});

elements.exportButton.addEventListener("click", () => {
  const records = state.user?.role === "student" ? (state.dashboard?.record ? [state.dashboard.record] : []) : state.records;
  downloadFile("ace-nexus-results.csv", toCsv(records), "text/csv;charset=utf-8");
});

elements.printButton.addEventListener("click", () => window.print());

if (state.token && state.user) {
  api("/api/me")
    .then(() => initializeDashboard())
    .catch(() => {
      clearAuth();
      window.location.reload();
    });
}
