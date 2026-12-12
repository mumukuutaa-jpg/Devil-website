# Devil Launcher website

This is the editable website, not the launcher app. It uses plain HTML, CSS, and JavaScript. There is no install, build step, API key, or external asset CDN.

## Open or publish

- **Preview:** extract the ZIP and open `index.html` in a modern browser. Keep the `assets` folder next to it. The images, fonts and sound effects work offline. The community and release links require internet access.
- **Publish:** upload the extracted files to any static web host, with `index.html` at the top level. Do not upload the ZIP as a webpage.

## Update your releases

Open **`config.js`** in a text editor. The two download links are separate:

- **PC link:** line **13**, inside `releases.pc.downloadUrl`
- **Android link:** line **14**, inside `releases.android.downloadUrl`

```js
releases: {
  pc:      { version: '1.1.1', downloadUrl: 'PASTE_PC_MEDIAFIRE_LINK_HERE' },
  android: { version: '1.0.1', downloadUrl: 'PASTE_ANDROID_MEDIAFIRE_LINK_HERE' }
}
```

Replace only the text between the quotes on each line. The PC install button will open the PC link, and the Android install button will open the Android link. They do not share a URL. Use a MediaFire link or any other HTTPS link. An empty `downloadUrl` sends that platform to your Discord invite; once you paste a link, that platform no longer uses Discord. Versions are numbers separated by dots; leave off the `v`.

`config.js` also holds your Discord, YouTube and Instagram addresses. The website updates its links, labels, version numbers, and download instructions automatically when JavaScript runs. Static fallbacks are in `index.html` if you also want to change what visitors with JavaScript disabled see.

## Controls

- Choose a world with the arrows, the three progress segments, the keyboard's left/right arrows, or a horizontal swipe over the scene.
- Select the speaker in the header to enable or mute sound effects. Sound starts off; the browser synthesizes it on the device.
- Use **Download Now** to compare the PC and Android versions. The platform cards and the version shortcuts under the hero buttons open the configured links in a new tab.
- The site honors the system setting for reduced motion.

## File guide

| File | Contents |
| --- | --- |
| `index.html` | Page text, links, inline SVG icons, and custom title lettering |
| `styles.css` | Layout, color palette, animations, 3D cubes, and responsive breakpoints |
| `config.js` | Version numbers, build destinations, and social links |
| `script.js` | Updates from config, navigation, reveal animations, release-card tilt, and FAQ |
| `effects.js` | World switching, pointer depth, embers, and synthesized sound effects |
| `assets/images/` | The supplied Devil logo, artwork and textures. Each world has a background and a separate transparent player layer. |
| `assets/fonts/` | Self-hosted Sora and Saira fonts with their SIL Open Font Licenses |

The Discord, Android and YouTube icon paths are from Simple Icons (CC0). All third-party marks belong to their respective owners. The site uses original voxel illustrations, not official Minecraft art. Devil Launcher is not an official Minecraft product and is not approved by or associated with Mojang or Microsoft.
