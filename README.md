# CERMAT QUEST

A responsive, installable web app for practising Czech and mathematics for the Czech secondary-school entrance exams (JPZ / CERMAT).

## Run locally

The quickest preview is to open `index.html` in a browser. For service-worker, offline and install testing, run it from a local web server instead:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Deploy to GitHub Pages

1. Create a new **public** GitHub repository (for example, `cermat-quest`).
2. Upload the **contents of this folder** to the repository root. `index.html` should be visible at the top level, not inside another nested folder.
3. Commit the files to the `main` branch.
4. Open **Settings → Pages**.
5. Under **Build and deployment → Source**, select **GitHub Actions**.
6. The included workflow (`.github/workflows/deploy.yml`) will publish the app. Open the URL shown in the Pages settings when the workflow finishes.

Every push to `main` automatically triggers a new deployment.

## Install on a device

Open the published HTTPS address in a supported browser:

- **Chrome / Edge (desktop):** use the install icon in the address bar, or the browser menu → Install app.
- **Android:** open the page in Chrome → menu → Install app / Add to Home screen.
- **iPhone / iPad:** open in Safari → Share → Add to Home Screen.

The app shell is cached for offline use after the first successful load. A first visit still requires an internet connection.

## Progress and privacy

- Progress is stored locally in the browser using `localStorage`.
- There is no account, analytics, backend or cloud synchronisation.
- Use **Profil → Exportovat můj postup** to download a JSON backup.
- Clearing browser data or switching browsers/devices does not transfer progress. Export a backup first if you need to keep it.

## Learning-content note

The app contains original practice questions and generated mathematics exercises. They are **not official CERMAT exam questions** and the app is not an official CERMAT product. Check the explanations and use official CERMAT sample papers alongside this app.
