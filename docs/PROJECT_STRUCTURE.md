# Bless Digital Lab — Project Structure

## Application
- `src/` — React application source code.
- `src/components/` — Reusable interface components.
- `src/pages/` — Application pages and dashboards.
- `src/lib/` — Firebase and application utilities.
- `public/` — Static assets, images and branding.

## Quality and maintenance
- `tests/` — Automated tests and Firestore security tests.
- `scripts/maintenance/` — Project maintenance utilities.
- `docs/` — Technical documentation.

## Configuration
- `package.json` — Dependencies and npm scripts.
- `package-lock.json` — Locked dependency versions.
- `vite.config.js` — Vite configuration.
- `eslint.config.js` — ESLint configuration.
- `firebase.json` — Firebase deployment and emulator configuration.
- `firestore.rules` — Firestore security rules.
- `.firebaserc` — Firebase project association.
- `.env.local` — Local environment configuration.
- `index.html` — HTML entry point.

## Generated files
- `dist/` — Production build output.
- `node_modules/` — Installed dependencies.

Generated files and local secrets should not be committed to Git.
Historical backups are stored outside this project.
