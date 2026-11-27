# Security Runbook — qr-code-batch-generator

## Security headers rollout (SEC-002, BATCH-01)

`vercel.json` now defines the security headers (CSP, `X-Content-Type-Options`,
`Referrer-Policy`, `X-Frame-Options` / `frame-ancestors`) and tightens
`Access-Control-Allow-Origin` from Vercel's static default `*` to the canonical
origin `https://qr-code-batch-generator-phi.vercel.app`. Justification for the
remaining CORS entry: this is a fully static SPA with zero cross-origin
consumers; the header is pinned to the deployment origin instead of `*` because
Vercel emits it for static responses and it cannot be removed from the platform
side.

**NOT YET APPLIED TO PRODUCTION.** Deploying is a console-only step and must be
done by a human:

1. Push the branch containing `vercel.json` (and the re-locked
   `package-lock.json`) to `origin/main` — or run `vercel deploy` from this
   directory with project credentials.
2. After the deployment completes, verify with:

   ```sh
   curl -I https://qr-code-batch-generator-phi.vercel.app/
   ```

   Expected: `content-security-policy`, `x-content-type-options: nosniff`,
   `referrer-policy: no-referrer`, `x-frame-options: DENY`, and
   `access-control-allow-origin: https://qr-code-batch-generator-phi.vercel.app`
   (replacing `*`), in addition to the existing HSTS header.

3. Note: `style-src 'unsafe-inline'` is limited to styles only; all scripts are
   strictly `'self'`. The app ships no inline scripts, no `{@html}`, and makes no
   network requests, so style-level inline is the only tolerated relaxation.

## Dependency advisories (SEC-001, BATCH-01)

Toolchain advisories cleared by re-locking `package-lock.json`
(`npm audit --omit=dev` → 0 vulnerabilities): vite 8.1.4→8.3.5,
postcss 8.5.17→8.5.32, devalue 5.8.1→5.9.4, nanoid 3.3.16→3.3.20,
source-map-js 1.2.1→1.2.2. Re-run `npm audit --omit=dev` before enabling any
CI build on shared runners.
