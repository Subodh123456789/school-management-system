# school-management-system

A responsive school-management starter for desktop and browser, built with React, Electron, Node.js, and SQLite. The same React interface runs in a browser or inside a Windows/macOS/Linux Electron window.

## Included in this first implementation

- React + Vite dashboard with a responsive layout.
- Local Node.js/Express API backed by SQLite (`data/school.sqlite` by default).
- First-account administrator signup and secure password hashing; subsequent sign-in uses short-lived JWTs.
- Student, staff, class, attendance, and fee record creation, listing, search, and deletion.
- English, Hindi, and Arabic interface labels, with right-to-left layout for Arabic.
- Electron desktop shell with context isolation and Node integration disabled.

This is an initial foundation, not a production-ready hosted service. The API currently runs locally; user/role administration, editing records, backups, audit logs, and production packaging are future work. Fees are displayed in USD in this starter and should be configured for the school's currency before use.

## Requirements

- Node.js 20 or newer and npm.
- Windows, macOS, or Linux for browser development; Electron builds should be packaged on the target operating system.

## Run the browser app

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`. Open <http://localhost:5173>. The API listens on <http://localhost:3001>; SQLite data is created automatically in `data/school.sqlite`.

Create the first administrator account from the sign-in screen. Only the first account can be created through public signup; after that, use the login form. The database is local to the machine running the Node server.

## Run the desktop shell in development

```bash
npm install
npm run desktop
```

This starts the local API, Vite development server, and Electron window together. The same database is used by browser and desktop development.

## Build the web interface

```bash
npm run build
npm run preview
```

To use a different API URL for a web deployment, set `VITE_API_URL` at build time. Deploying the web interface requires separately hosting the Node API and SQLite database; SQLite is intended for a single local server, not multiple serverless instances.

## Configuration and security notes

- Copy `.env.example` to `.env` and set a long, unique `JWT_SECRET` before any non-local deployment. Do not commit `.env` or expose the SQLite file publicly.
- The first account receives the `admin` role. The schema also defines a `staff` role, but user invitation and role-management screens are not implemented yet.
- Keep the API on a trusted machine/network. Add HTTPS, rate limiting, backup/restore, access-control policies, and production deployment configuration before handling real student information.
- SQLite is created automatically; to back up local data, stop the API and copy `data/school.sqlite`.

## Project layout

```text
src/                 React UI, translations, and styles
server/              Express API and SQLite schema
 electron/            Electron desktop entry point
```

## License

MIT. See [LICENSE](LICENSE).
