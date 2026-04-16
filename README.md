# Ace Nexus

Ace Nexus is a lightweight full-stack student result management website generated from your prompt. It now supports both local file storage and cloud-ready MySQL storage through environment configuration.

## Features

- Role-based login for admin, faculty, and student users
- Admin tools to add students and subjects
- Faculty/admin result publishing with automatic grade and GPA calculation
- Student result view with print-to-PDF support
- Search and filter tools
- Notification feed and simple analytics
- MySQL-ready schema, seed script, and Docker support

## Local mode

1. Copy [.env.example](C:\Users\Vydik\OneDrive\Documents\project\.env.example) to `.env`
2. Keep `DB_PROVIDER=file`
3. Run:

```bash
npm install
node server.js
```

Then open [http://localhost:3000](http://localhost:3000).

## Cloud / MySQL mode

1. Create a MySQL database
2. Run [schema.sql](C:\Users\Vydik\OneDrive\Documents\project\schema.sql)
3. Optionally run [seed.mysql.sql](C:\Users\Vydik\OneDrive\Documents\project\seed.mysql.sql)
4. Set `.env` like this:

```env
DB_PROVIDER=mysql
DB_HOST=your-mysql-host
DB_PORT=3306
DB_USER=your-user
DB_PASSWORD=your-password
DB_NAME=ace_nexus
PORT=3000
```

5. Run:

```bash
npm install
node server.js
```

## Deploy options

- Render / Railway / Fly.io: deploy the Node app and point it at a hosted MySQL database
- AWS / Azure / GCP: deploy the app container and use a managed MySQL instance
- Docker: use [Dockerfile](C:\Users\Vydik\OneDrive\Documents\project\Dockerfile)

## Demo logins

- Admin: `admin@acenexus.edu` / `Admin@123`
- Faculty: `faculty@acenexus.edu` / `Faculty@123`
- Student: `student@acenexus.edu` / `Student@123`

## Project structure

- [server.js](C:\Users\Vydik\OneDrive\Documents\project\server.js) - app server and API routes
- [storage.js](C:\Users\Vydik\OneDrive\Documents\project\storage.js) - file/MySQL storage adapter
- [public](C:\Users\Vydik\OneDrive\Documents\project\public) - frontend files
- [data/store.json](C:\Users\Vydik\OneDrive\Documents\project\data\store.json) - local demo data
- [schema.sql](C:\Users\Vydik\OneDrive\Documents\project\schema.sql) - MySQL schema
- [seed.mysql.sql](C:\Users\Vydik\OneDrive\Documents\project\seed.mysql.sql) - MySQL seed data

## Notes

- Passwords are stored as salted `scrypt` hashes.
- File mode remains the fastest way to test locally.
- MySQL mode is the recommended path for a real cloud deployment.
