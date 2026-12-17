# Devil Launcher website

A static, responsive website for the Devil Launcher PC and Android releases. Built with HTML, CSS, and plain JavaScript—no framework, build step, external image library, or hosted font dependency.

## Publish with GitHub Pages

1. Download and extract `devil-launcher-github.zip`.
2. Upload the **contents** of the extracted folder to the root of your GitHub repository. Keep `assets/fonts/` and `assets/images/` in the same relative locations as the HTML file.
3. Open **Settings → Pages**. Select **Deploy from a branch**, choose your branch (usually `main`) and **/(root)**, then save.
4. Wait for GitHub Pages to publish. Preview the published page or serve the project locally. Opening `index.html` by itself in a file-only preview may not load its CSS, JavaScript, or local assets.

## Set your download links

Edit **`config.js`**. These are two independent URLs:

- **PC:** line **13** — `releases.pc.downloadUrl`
- **Android:** line **14** — `releases.android.downloadUrl`

```js
releases: {
  pc:      { version: '1.1.1', downloadUrl: 'PASTE_PC_LINK_HERE' },
  android: { version: '1.0.1', downloadUrl: 'PASTE_ANDROID_LINK_HERE' }
}
```

Paste each platform's own HTTPS link between its quotes. The PC buttons use only the PC link; the Android buttons use only the Android link. A blank URL falls back to the Discord invite for that platform. Version numbers and social URLs are also in `config.js`.

## Features

- The interactive hero sculpture is CSS-built. The PC, Android, download-path, and community illustrations are custom vector designs exported as PNG files; no character artwork is loaded on the page.
- Drag the 3D object with a mouse or touch, use arrow keys while it is focused, or select **Reset view**.
- The speaker control enables optional synthesized sound effects. Sound starts muted and is only generated after a visitor opts in.
- Separate PC and Android release cards, three-step download guide, social links, FAQ, responsive navigation, and reduced-motion support.
- The supplied red D logo is retained as the browser-tab icon. It is not used as a character illustration.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page content, accessible navigation, inline icons, and image placements |
| `styles.css` | Layout, typography, responsive design, CSS 3D object, visual styling, and animation |
| `config.js` | PC and Android versions/links, plus Discord, YouTube, and Instagram URLs |
| `script.js` | Navigation, release link setup, FAQ, reveal effects, and card tilt |
| `effects.js` | Optional sound effects and drag/touch/keyboard 3D interaction |
| `assets/images/favicon.png` | Cropped supplied logo used for the browser tab |
| `assets/images/pc-build.png` | Original vector illustration for the PC release card |
| `assets/images/android-build.png` | Original vector illustration for the Android release card |
| `assets/images/download-path.png` | Three-stage platform/download/support diagram |
| `assets/images/community-cubes.png` | Abstract cube artwork for the community panel |
| `assets/fonts/` | Self-hosted Sora and Saira fonts with their SIL Open Font Licenses |
| `.nojekyll` | Keeps GitHub Pages from applying Jekyll processing |

The site is an independent project, not an official Minecraft product and not approved by or associated with Mojang or Microsoft. Third-party platform marks belong to their respective owners.
