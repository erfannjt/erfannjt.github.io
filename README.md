# Erfan Nejati's website

A plain website: one page, one stylesheet, one script for the banners, no build step. Double-click `index.html` to preview it.

| To change | Edit |
|---|---|
| Any text or link | `index.html` (each section has a heading comment) |
| Colours, column width, spacing | the top of `style.css` |
| CV | build `My-CV-web.tex` (the public version, kept outside this folder) and save the PDF as `files/cv.pdf` |
| Photo | `images/erfan-cutout.webp`, a portrait with the background removed (the original, `images/erfan.jpg`, is the picture given to search engines) |
| Icon in the browser tab and in Google results | `images/icon.png` (`images/icon-iphone.png` when someone adds the page to an iPhone Home Screen). Google does not accept SVG |
| What search engines read | the title, the description and "For search engines" in the `<head>` of `index.html`, then `sitemap.xml` and `robots.txt` |
| What happens when someone points at a card or video | "What moves when someone points at it" in `style.css` |
| How the PhD papers unfold, and the "Hide details" and "Show details" buttons | "Opening view" near the end of `index.html` (`unfoldAt` sets when, `glideTime` how fast the menu scrolls, `unfold` how fast a paper appears, `fast` and `slowTime` how a very fast scroll slows down there) and in `style.css`; to switch it off, delete that script and the short one at the end of `<head>` |
| The glass look of the top bar | `.bar::before` in `style.css` |
| Greetings in the top bar | the list `greetings` near the end of `index.html` |
| Visitor statistics | see them at https://cloud.umami.is; the code is at the end of `index.html` |
| Banner colours, and how much they move | the palette and the numbers at the top of `banner.js` |

Update each September: "third-year" in the introduction and in `images/share.jpg` (the preview card for shared links), and the course list.

The email address is not written anywhere on the page. A short script at the end of `index.html` puts it together when someone clicks "Email".

If a browser cannot draw the moving banners, it shows `images/banner.jpg` instead (`images/banner-tall.jpg` on phones).

## Publish

The site belongs in a GitHub repository named `erfannjt.github.io`. Whatever is on its main branch appears at https://erfannjt.github.io within a few minutes. The page in `my-website` sends visitors of the old address to the new one.

## Credits

- Colours and spacing: IBM's Carbon design language
- Fonts: STIX Two Text, and Vazirmatn for the Persian greeting, under the licence in `fonts/LICENSE.txt`
- Profile icons: Simple Icons (public domain)

## Copyright

© 2026 Erfan Nejati. All rights reserved. The code, design, text, figures and photo may not be reused without permission. The fonts and the profile icons keep their own licences.
