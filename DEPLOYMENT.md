# Frontend production deployment

This repository contains three independent Vite applications. Deploy each as its own static site; do not configure the repository root as a single npm project.

## Static-site projects

| Application | Hosting project root | Build command | Output directory |
| --- | --- | --- | --- |
| Customer | `fixit-customer` | `npm ci && npm run build` | `dist` |
| Provider | `fixit-provider` | `npm ci && npm run build` | `dist` |
| Admin | `fixit-admin` | `npm ci && npm run build` | `dist` |

The apps use Vite and the shared assets in the repository-level `public/` folder. Configure each hosting project to build from the specified app root with access to the repository checkout. If the host isolates project roots and cannot access `../public`, configure the build root at repository level and run the app-specific command from its folder, or use a monorepo-aware static host.

## Public environment variables

Set this value independently on all three hosting projects before building:

```text
VITE_API_BASE_URL=https://api.example.com/api/v1
```

Also set the cross-app links where used:

- Customer: `VITE_PROVIDER_APP_URL=https://provider.example.com/`
- Provider: `VITE_CUSTOMER_APP_URL=https://app.example.com/`

Replace example domains with the real HTTPS origins. Vite embeds every `VITE_*` value in the browser bundle. These values are public configuration, not secrets. Never add database URLs, Mailgun keys, signing secrets, or private tokens.

The local `.env.example` files use `http://localhost:8000/api/v1`, matching the FastAPI backend's local port. Production hosting dashboards must override that value with the deployed API URL.

## Domains, cookies, and CORS

Prefer custom domains under one registrable domain, for example:

- `app.example.com`
- `provider.example.com`
- `admin.example.com`
- `api.example.com`

Configure the backend's `ALLOWED_ORIGINS` to the exact frontend origins (scheme + host + optional port, no path and no trailing slash). Credentialed browser requests require the frontend clients' `credentials: include`, an explicit CORS origin, and `Access-Control-Allow-Credentials: true`.

The backend session and CSRF cookies are host-scoped to the API. Use `COOKIE_SECURE=true` over HTTPS. Sibling subdomains on the same site can normally use `COOKIE_SAMESITE=lax`. If the frontends and API are genuinely cross-site, configure `COOKIE_SAMESITE=none` (which requires Secure) and test real browsers carefully because third-party-cookie restrictions may still block sessions. Do not try to solve this with wildcard CORS.

## SPA hosting

Configure the static host to serve the app's `index.html` as the fallback for unknown application routes. This keeps direct navigation and refreshes working if path-based routes are added later. Confirm that static assets return with correct content types and HTTPS.

## Production verification

After all sites and the API are deployed:

1. Open each app over HTTPS and confirm the built API URL points to the production API, not localhost.
2. Verify browser CORS preflight and credentialed requests from all three deployed origins.
3. Sign in, refresh the page, call `/auth/me`, perform one CSRF-protected mutation, and log out.
4. Verify customer/provider sessions are not lost during navigation between the app and API origins.
5. Confirm the admin app rejects non-admin accounts; backend authorization remains the security boundary.
6. Exercise API-backed workflows and separately identify any screens still displaying demo/local data.
7. Test a narrow mobile viewport and a desktop viewport for each deployed app.

The frontend repository cannot create hosting projects, domains, DNS records, or provider secrets. Those operations require the selected hosting account. Keep deployment URLs and a completed smoke-test record in the release notes once the real domains are known.
