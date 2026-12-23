# 🎄 E-Christmas Card

A ridiculous, over-animated Christmas card. Plain HTML, CSS and JS, no build step.

## Structure

```
index.html      page structure
css/style.css   styles + all animations
js/config.js    ✏️ your content (name, paragraphs, present, countdown)
js/main.js      logic and effects (snow sky, letter pop-in, emoji bursts, countdown)
js/fx.js        canvas particle engine (fireworks, sparks, shockwaves, confetti, glitter trail)
```

## Personalise

Edit `js/config.js` and replace every `TODO`.
The "ridiculous" page (everything explodes at once) is set with `ridiculousPage`, which is the paragraph index starting at 0. Set it to `-1` to turn it off.
To add an effect, add a function to the `EFFECTS` array in `js/main.js`.

## Test locally

Open `index.html` in a browser. To test on your phone, run
`python -m http.server` and open `http://<your-pc-ip>:8000` from the phone (same Wi-Fi).

## Deploy on GitHub Pages

1. Push this folder to a GitHub repo.
2. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Your card will be at `https://<username>.github.io/<repo>/`.
