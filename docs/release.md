# Pre-deployment checklist

For the standalone educational site, see the [Pages guide](pages.md). The checklist below applies to the full shop. This application runs locally. No deployment has been authorized.

| Location | Configuration to prepare |
| --- | --- |
| Frontend | Use Node 20.19+ or 22.12+, run npm ci and npm run build in frontend, serve dist including pose assets, and configure SPA fallback for page routes. Set VITE_API_BASE_URL to the HTTPS API origin. Browser variables are public. |
| API | Build backend with Java 21 and the Maven wrapper. Set SERVER_ADDRESS and SERVER_PORT for the host. Disable the local profile and seeding. Store a random JWT_SECRET and database credentials in the host's secret manager. |
| PostgreSQL | Configure DB_URL, DB_USERNAME and DB_PASSWORD for a dedicated database with TLS. Replace automatic schema updates with reviewed migrations before a public deployment. |
| Optional mail | Configure MAIL_HOST, MAIL_PORT, MAIL_USERNAME and MAIL_PASSWORD only for an authorized sender. Review notification contents and logs. |
| Payment | Keep the sandbox isolated. ESEWA_PAYMENT_URL, ESEWA_PRODUCT_CODE and ESEWA_SECRET_KEY belong on the server. Do not enable real payments. |

Before sharing a hosted demo, replace loopback-only CORS entries in SecurityConfig with the approved origin. Verify HTTPS, browser permission handling, model asset delivery, token lifetime, admin access and order ownership. Review dependencies, logging, image rights, attribution and any personal data in demo records.

Before accepting payments, compute totals from server records, validate return destinations, verify settlement with the provider and make order and inventory transitions safe to retry. The current sandbox initiation does not establish payment success.

Repository visibility and hosting are separate decisions. Obtain explicit approval before making the repository public or deploying.
