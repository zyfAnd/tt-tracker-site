# 乒乓记录官网 · TT Tracker website

Static site for the TT Tracker app: home page and privacy policy, in Chinese and English.

- `site/` — the published files (plain HTML and CSS, no build step)

## Deployment

Cloudflare Pages is connected to this GitHub repo. Every push to `main` is deployed automatically:

- Build command: none
- Build output directory: `site`

Live URLs:

- https://tt.kg2s.com/ — 中文首页
- https://tt.kg2s.com/privacy/ — 隐私政策
- https://tt.kg2s.com/en/ and /en/privacy/ — English

Do not commit tokens or account secrets to this repository.
