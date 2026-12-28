# Set Kyaw — Branding Portfolio

Minimal editorial branding portfolio built with static HTML, CSS, and vanilla JS — zero build step required.

## Deploy to GitHub + Cloudflare Pages

### 1. Push to GitHub
Create a new repository on GitHub (for example `setkyaw-portfolio`), then upload this folder or push from Terminal:

```bash
cd /Users/dermamk/.gemini/antigravity/scratch/branding-portfolio
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Deploy on Cloudflare Pages
1. Open the **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your GitHub repository.
3. Use these build settings:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` *(or leave empty)*
4. Click **Save and Deploy**.

### 3. Connect Your Custom Domain
1. In your Cloudflare Pages project, open the **Custom domains** tab.
2. Click **Set up a custom domain** and enter your domain (e.g., `setkyaw.com` or `setkyawdesign.io`).
3. If your domain is already on Cloudflare DNS, Cloudflare automatically creates the `CNAME` record and provisions SSL.
4. Optionally add `www.<yourdomain>` as well and configure a Redirect Rule in Cloudflare to redirect `www` → apex domain.
