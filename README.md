# Father's Day Passport 🎁

An interactive gift site — seven layers to unwrap, each revealing something new.

## Open locally

Just double-click `index.html`, or from the terminal:

```bash
open fathers-day-site/index.html          # macOS
start fathers-day-site/index.html         # Windows
xdg-open fathers-day-site/index.html      # Linux
```

No build step, no dependencies, no server needed.

---

## Add your photos

Drop photos into the `images/` folder. Expected filenames:

| File               | Where it appears                              |
|--------------------|-----------------------------------------------|
| `hero-dad.jpg`     | Passport photo (Layer 1) + final collage      |
| `vacation-1.jpg`   | Destination wheel reveal + final collage      |
| `vacation-2.jpg`   | Destination wheel reveal                      |
| `vacation-3.jpg`   | Spare (optional)                              |
| `family-1.jpg`     | Constellation final photo + final collage     |

To change file paths (e.g., different names), update the `IMAGES` config object
at the top of `script.js` — it's the only place to touch.

Recommended image sizes: 800–1200 px wide, JPEG quality 80 is fine.

---

## Personalise the text

| What to change          | Where                                        |
|-------------------------|----------------------------------------------|
| Dad's actual name       | `index.html` — search `[Dad's Name]`         |
| Your name (signature)   | `index.html` — search `[Your Name]``         |
| Year in the stamp       | `index.html` — search `Father's Day 2025`    |
| Destination memories    | `script.js` — `DESTINATIONS` array          |
| Star card text          | `script.js` — `STAR_DATA` object            |

---

## Deploy (optional)

### GitHub Pages
1. Push the `fathers-day-site/` folder (or the whole repo) to GitHub.
2. Go to **Settings → Pages → Source**, pick `main` branch and `/` root.
3. Share the link!

### Netlify
Drag-and-drop the `fathers-day-site/` folder onto [netlify.com/drop](https://app.netlify.com/drop).
Done in 10 seconds.

---

## Easter egg

There's a barely-visible 5th envelope on the corkboard labelled **"Uncle Mode 🔒"**.
Your dad might spot it. He might not. Either way, it's there.
