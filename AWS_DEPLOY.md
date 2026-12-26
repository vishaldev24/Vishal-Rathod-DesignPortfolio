# Hosting `portfolio_26` on AWS Amplify (Free Tier)

This repository is pre-configured with [`amplify.yml`](./amplify.yml) so AWS Amplify builds and hosts the static Vite + React + Three.js bundle straight from GitHub with automatic CI/CD on every push.

## 1. Deploy from GitHub to AWS Amplify (Free Tier)

1. Sign in to the **AWS Console** → open **AWS Amplify**.
2. Click **Create new app** → choose **GitHub**.
3. Authorize AWS Amplify to read `vishaldev24/portfolio_26` and select the **`main`** branch.
4. Amplify auto-detects `amplify.yml` (`npm ci` → `npm run build:static` → publishes `dist/`).
5. Click **Save and deploy**.
6. In ~1–2 minutes your site goes live with **free HTTPS/SSL** at:
   `https://main.<app-id>.amplifyapp.com`

### Single-Page App (SPA) Rewrite Rule
In **Amplify Console → Hosting → Rewrites and redirects**, add:
- Source address: `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp|pdf)$)([^.]+$)/>`
- Target address: `/index.html`
- Type: `200 (Rewrite)`

### Free Tier Limits (check current AWS pricing page)
AWS Amplify Hosting Free Tier covers static sites generously for personal portfolios (typically **1,000 build min/month**, **5 GB stored**, **15 GB data transfer/month** for 12 months, and low cents/month afterward for light portfolio traffic). Always set a **\$1 AWS Budgets alert** in Billing Console so there are zero surprises.

## 2. Custom Domain with Your Name — Honest Options

AWS Amplify and AWS Route 53 **do NOT provide a free `.com` / custom top-level domain**:
- **Included free:** `https://main.<app-id>.amplifyapp.com` (AWS Amplify), `vishaldev24.github.io` (GitHub Pages), or `*.vercel.app`.
- **Free 1-year custom domain (if student-eligible):** Apply for the **GitHub Student Developer Pack** (offers free 1-year `.me` / `.tech` domains via Namecheap / Name.com), then connect it in **Amplify → Domain management**.
- **Paid (cheapest AWS option):** Register directly in **Route 53** or **Cloudflare Registrar** (at-cost pricing, typically ~\$9–\$15/yr for `.com` or lower for `.dev`/`.in`/`.link`), then point DNS to Amplify for free automated SSL certificates.
