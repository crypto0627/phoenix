# PHOENIX

A small, mobile-first personal growth tracker for five learning and life goals. It runs in the browser without a backend and can be installed on an iPhone home screen.

## Local development

Node.js 22 or newer. No third-party runtime dependencies.

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000.

```sh
npm run check
npm test
npm run security
npm run build
```

The production files are written to `dist/`.

## Data

Entries are stored with localStorage on the current origin and browser profile. Use Settings to export or restore a JSON backup. The app does not send records to an API, and changing domains does not migrate localStorage automatically. Calendar reminder files can be added to iOS Calendar; background web notifications are not implemented.

## Deployment

CI runs on pull requests and main commits. The production job is deliberately disabled until the Cloudflare Pages project and GitHub production environment have been configured. See [deployment.md](docs/deployment.md).

## Security

See [SECURITY.md](SECURITY.md) for scope, threat model and reporting. Never commit backups, personal notes, environment files, tokens or credentials.
