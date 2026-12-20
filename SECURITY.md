# Security policy

PHOENIX is a local-first static web application. There is no authentication service, remote database, analytics SDK, or application runtime dependency. The public source includes no actual user journal or progress records.

## Threat model

- CSP rejects third-party scripts, inline scripts/styles, plugins, and framing; security headers are configured for Cloudflare Pages.
- User-entered notes and imported backup strings are escaped before rendering. Imports validate expected fields and ranges. Local data remains accessible to scripts on the same origin, so a dedicated origin is recommended.
- Backups are readable JSON. Keep these files private; browser storage is not an encrypted vault. Device sharing, browser extensions, malware, and compromised hosting are outside the app's protections.
- CI uses read-only repository access, full-SHA pinned actions and tests. Production secrets are only required for the deploy job and should live in a protected GitHub environment.
- The automated secret check and manual review are limited checks, not a penetration test or proof of absence of vulnerabilities. Verify TLS and headers on the final production domain.

Report a vulnerability privately via the repository's security advisory feature if enabled. Do not include personal journals or tokens in public issues.
