# 乒乓记录官网 · TT Tracker website

Static site for the TT Tracker app: home page and privacy policy, in Chinese and English.

- `site/` — the published files (plain HTML and CSS, no build step)
- `.github/workflows/deploy.yml` — publishes `site/` to Cloudflare Pages on every push to `main`

Live URLs (after deploy):

- https://tt-tracker.pages.dev/ — 中文首页
- https://tt-tracker.pages.dev/privacy/ — 隐私政策
- https://tt-tracker.pages.dev/en/ and /en/privacy/ — English

## One-time setup

1. In Cloudflare, create a Pages project named `tt-tracker` (Workers & Pages → Create → Pages → Direct Upload).
2. Create an API token with the **Cloudflare Pages: Edit** permission.
3. In this repo on GitHub, add two repository secrets (Settings → Secrets and variables → Actions):
   - `CLOUDFLARE_API_TOKEN` — the token from step 2
   - `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare account ID

After that, every push to `main` deploys automatically. You can also run the workflow by hand from the Actions tab.

Do not commit tokens or account secrets to this repository.
