# Interactive Portfolio Website

A responsive developer portfolio built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**, featuring a live in-browser Customizer, iOS 18 glassmorphism, 3D Hero Motion UI, PFP image cropper with auto edge-blending, and repeatable scroll reveal animations.

## Public site and local admin

Run `npm install` once from the project folder. Use `npm run dev` to open the public site at the URL shown in your terminal. Visitors see the saved portfolio and can switch theme for their visit. The public page ignores browser drafts.

To edit the site, run `npm run admin` in Command Prompt. If your dev server is already running, open `/admin` on that same server instead.

1. Copy the single-use code displayed in the terminal after the sign-in page opens. The code expires after five minutes. Reload the page to request a code again.
2. Sign in and use **Customize** or the section edit buttons. The eye icon previews the draft. **Public view** opens the last saved version in another tab.
3. Close the customizer and choose **Save public version** to update `src/data/published.json`. Until the first save, the public site uses the sample content in `src/data/defaultPortfolio.ts`. Review sample links and personal details before saving. Everything in the saved file is public, including hidden sections.
4. Sign out when finished. The local server supports one admin session at a time. Sessions expire after two hours or when the server restarts.
5. Rebuild to update `dist`. For GitHub Pages, commit the saved JSON with your changes and push to `main` to trigger deployment.

Drafts stay in browser storage after sign-out. Use the same browser profile, host and port to recover earlier edits. To move drafts, export and import JSON under **Contact & Data**. Use a trusted computer and keep the development server local. The production build excludes the admin screen and has no write API.

## Exploring the portfolio

Choose **Customize → Hero & Theme → Kinetic** for the interactive Three.js scene. Drag the sculpture or focus it and use the arrow keys. The controls below it switch shapes. The scene follows the accent color, respects reduced motion and stops animating offscreen. The four portrait layouts remain available in the same panel.

The Projects carousel rotates every six seconds. Drag or swipe to browse, or use the arrow keys with a gallery control focused. Open any portrait to see project details and press Escape to close. The illustrated covers follow the site theme and update with the project titles. To replace it for a project, set **Portrait cover URL** in **Edit Projects**. A portrait image with a 2:3 aspect ratio works best.

The contact form opens a draft in the visitor's email app for them to send.

## Local Development

```bash
npm install
npm run dev
node --test tests/admin.test.mjs
```

## Production Build

```bash
npm run build
```

## Version Control & GitHub Pages Hosting

1. Initialize and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: portfolio website"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every push to `main` automatically runs `.github/workflows/deploy.yml` and publishes your live site.

### Saving Future Updates (Version Control)

```bash
git add .
git commit -m "Describe your change"
git push
```
