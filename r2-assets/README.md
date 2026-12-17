# Cloudflare R2 Asset Staging Folder

Drop your client PNG logos, campaign photos, and vertical/landscape videos into the folders below, then run:

```bash
npm run r2:upload
```

## Expected Folder Structure

```text
r2-assets/
├── showreel/
│   └── agency-reel.mp4
└── clients/
    ├── the-brewery/
    │   ├── logo.png
    │   ├── cover.jpg
    │   ├── photo-1.jpg
    │   ├── photo-2.jpg
    │   └── reel-1.mp4
    ├── the-house-of-earthmonk/
    │   ├── logo.png
    │   ├── cover.jpg
    │   ├── photo-1.jpg
    │   └── reel-1.mp4
    ├── firangii-gujarati/
    │   ├── logo.png
    │   ├── cover.jpg
    │   ├── photo-1.jpg
    │   └── reel-1.mp4
    ├── aticha/
    │   ├── logo.png
    │   ├── cover.jpg
    │   ├── photo-1.jpg
    │   └── reel-1.mp4
    ├── eloura/
    │   ├── logo.png
    │   ├── cover.jpg
    │   ├── photo-1.jpg
    │   └── reel-1.mp4
    ├── kavish/
    │   ├── logo.png
    │   ├── cover.jpg
    │   ├── photo-1.jpg
    │   └── reel-1.mp4
    ├── gauri-saree/
    │   ├── logo.png
    │   ├── cover.jpg
    │   ├── photo-1.jpg
    │   └── reel-1.mp4
    └── vellorea/
        ├── logo.png
        ├── cover.jpg
        ├── photo-1.jpg
        └── reel-1.mp4
```

## Quick Cloudflare R2 Setup

1. In the **Cloudflare Dashboard** → **R2 Object Storage**, create a bucket (e.g. `the-creative-social-house`).
2. Under the bucket's **Settings → Public Access**, enable the `r2.dev` public URL or attach a custom domain (e.g. `cdn.thecreativesocialhouse.com`).
3. Under **R2 → Manage R2 API Tokens**, create an API token with **Object Read & Write** permissions for your bucket.
4. Copy `.env.example` to `.env` and paste your `VITE_R2_PUBLIC_URL`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `R2_BUCKET_NAME`.
5. Run `npm run r2:upload` to sync everything to Cloudflare R2.
6. Run `npm run r2:list` anytime to verify uploaded files and URLs.

