# Interactive Portfolio Website

A responsive developer portfolio built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**, with a local customizer, interactive 3D hero, portrait cropper, and scroll-linked motion.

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

Under **Customize → Hero & Theme → Background & motion**, use **Liquid glass across the site** for the floating navigation, reflective controls and glass lenses on the editorial portrait. The blur and tint sliders also apply to the optional full hero panel. Turn the site-wide switch off to return to the original line drawing and flat controls.

The navigation, landing page and sections share a responsive 12-column grid. The editorial layout pairs the name with a paper cutout of the uploaded portrait. A transparent portrait works best. Turn **Paper burn on portrait** on or off under **Customize → Hero & Theme → Background & motion**. The effect reveals the portrait on entry and follows your scroll. Visitors who prefer reduced motion see the finished cutout immediately.

Scroll in either direction to move the hero layers, About landscape, skill orbits, project ribbon and experience timeline. The section entrances follow scroll position. Stat counters finish counting even when scrolling stops. The system's reduced motion preference disables these effects, and the admin motion settings for the hero, skills and experience apply individually.

Choose **Customize → Hero & Theme → Kinetic** for the interactive Three.js scene. Drag the sculpture or focus it and use the arrow keys. The controls below it switch shapes. The scene follows the accent color, respects reduced motion and stops animating offscreen. The four portrait layouts remain available in the same panel.

The Projects gallery glides by one card every six seconds, even with a single project. Hover over the cards or focus a gallery control with the keyboard to pause. Drag, swipe or use the arrow keys to browse. Open any portrait to see project details and press Escape to close. Reduced motion disables automatic movement. The illustrated covers follow the site theme and update with the project titles. To replace a cover, set **Portrait cover URL** in **Edit Projects**. A portrait image with a 2:3 aspect ratio works best.

Projects with “portfolio” in the title use a series of illustrations based on the current portrait, initials, background and accent. A custom portrait cover takes priority. The optional **Gallery caption** provides a short introduction above the artwork. **View Project** always opens the full description.

The contact form opens a draft in the visitor's email app for them to send.

The Open Source Stars stat reads the sum of stars on public, non-fork repositories owned by the GitHub username set under **About → Stats** in the admin panel. The page reads the count when opened and checks again about every 15 minutes while open, using a 15-minute browser cache. New stars appear without a new deployment. When GitHub cannot be reached or its API limit is reached, the saved stat value remains visible. Other stats still use their saved values.

## Local Development

```bash
npm install
npm run dev
node --test tests/admin.test.mjs tests/glass.test.mjs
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
