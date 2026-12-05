# Jonathan Choi — Portfolio

A static, multi-page site: plain HTML, CSS and JavaScript with no build step and no dependencies.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home: hero, Works list, About Me |
| `lcs.html` | League Championship Series Fan Experience |
| `nyt.html` | New York Times Playlists |
| `watg.html` | Wool and the Gang’s Untangled |
| `gen.html` | Generational Library Microsite and Assets |
| `galaxy.html` | The Galaxy |

Every page has the same header, footer and overlays, and shares two files:

- `css/styles.css`: all styles, including light and dark mode, layout and animations.
- `js/main.js`: all interactions. It works out which page it's on and only sets up what that page needs.

Asset folders:

- `img/`: images and GIFs.
- `media/`: videos (H.264 MP4 with poster frames).
- `docs/`: the résumé PDF.
- `fonts/`: PP Neue Montreal web fonts.

## How navigation works

- **Moving between pages:** links to another page fade the current page out, then the new page fades in. This works with real page loads, so each page has its own URL, title and description, and the browser's Back and Forward buttons work normally.
- **Home page sections:** "Works" and "About Me" link to `index.html#works` and `index.html#about`. On the home page they scroll smoothly; from any other page they open the home page at that section.
- **Old links:** links from the earlier single-page version, such as `index.html#lcs` or `index.html#work-2`, redirect to the matching page file.

## Deploying

Upload the whole folder as-is to any static host, such as Netlify, Vercel, GitHub Pages or Cloudflare Pages. Keep all the `.html` files at the root, next to the `css`, `js`, `img`, `media` and `docs` folders.

To preview it locally, run a simple server from this folder, for example `python3 -m http.server`, then open http://localhost:8000. Opening `index.html` directly also works.

## Editing

- **Header or footer:** these are repeated in each `.html` file, so change them in all six.
- **A case study:** edit its own file.
- **"More works" lists and the home Works list:** these are built by `js/main.js` from the `works` list near the top of that file.

## Notes

- **Fonts:** PP Neue Montreal is self-hosted from `fonts/` (woff2, with woff as a fallback). The `@font-face` rules are at the top of `css/styles.css`, and each page preloads Regular and Medium. The site uses Regular (400), Italic (400) and Medium (500). Thin (100), Light (300), Book (450) and Bold (700), with their italics, are set up and only download if you use them. Book and Regular are both weight 400 inside the font files, so Book is mapped to 450. Fonts load with `font-display: fallback`, and a backup font sized to match (`"PP Neue Montreal Fallback"`) covers slow first visits, so text doesn't jump between pages. Check that your PP Neue Montreal licence covers web use on your domain.
- **Dark mode:** follows the viewer's system setting until they click the clock icon. Their choice is then remembered across pages in localStorage under `jc-mode`. A small script in each page's `<head>` applies it before the page draws, so pages never flash light first. The header, nav and footer also never animate as a page loads.
- **Clock:** shows Vancouver time (America/Vancouver).
- **Résumé:** the footer "Resume" link opens `docs/Jonathan_Choi_Resume_Winter_2026.pdf` in a new tab. The PDF includes your phone number.
