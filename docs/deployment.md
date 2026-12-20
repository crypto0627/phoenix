# Deployment

1. Create a Cloudflare Pages **Direct Upload** project named `phoenix` using production branch `main`.
2. Create a custom Cloudflare API token limited to the intended account and the `Cloudflare Pages: Edit` account permission. Do not grant zone DNS or global API-key access to the CI token. Pages Edit covers the selected account, not only this project; use a dedicated account if stricter isolation is required.
3. In GitHub, create the production environment. Restrict deployment branches to `main`, add an appropriate reviewer policy if available, and store account ID and token in environment secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`.
4. Enable the main branch ruleset (require a pull request and the verify check, disallow force pushes and deletion). Restrict workflow permissions, do not send secrets to pull requests from forks.
5. Create repository variable `DEPLOY_ENABLED=true`. Dispatch the workflow only after reviewing the CI and security results.
6. In Cloudflare Pages, add `phoenix.jakekuo.com` under Custom domains; verify current DNS before adding any record. Use Cloudflare-managed HTTPS and confirm certificate issuance.
7. Verify live security headers and core functions, including backup/restore and record storage. Keep the original domain available for any data export.

Reference: https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/
