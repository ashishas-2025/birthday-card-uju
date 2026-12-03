# Birthday Keepsake Website

A mobile-first, multi-page birthday keepsake storybook built with pure HTML, CSS, and JavaScript — ready to publish directly on **GitHub Pages** with zero build steps.

## Pages Included
1. `index.html` — Cover & Interactive Wax-Seal Birthday Envelope
2. `stand-by-me.html` — *My Anchor: The One Who Stands With Me* (interactive note deck)
3. `good-listener.html` — *Safe Space: A Heart That Truly Listens* (interactive whisper cards)
4. `imperfect-us.html` — *Real Love: Imperfections, Disagreements & Us* (interactive 3D flip card)
5. `our-goals.html` — *Our Dreams: Achieving Every Goal Together* (interactive checkable goals list)
6. `forever-and-marry.html` — *Always & Forever: My Everything & Our Forever* (interactive promise-seal ring)
7. `birthday-wish.html` — *Birthday Wish: Make a Wish* (blow-out birthday candle + full Polaroid gallery lightbox)

## Background Music
1. Place your `.mp3` file at `assets/music/song.mp3` (already configured in `assets/js/app.js` via `CUSTOM_SONG_PATH`).
2. The song attempts to play automatically when opening a page; on mobile browsers that block unmuted autoplay before interaction, it starts immediately on the very first tap anywhere on the page.
3. You can also pause or resume anytime with the **Play Song** / **Playing** button in the top bar.

## How to Publish on GitHub Pages
1. Create a new repository on GitHub (for example, `happy-birthday`).
2. Upload all files and folders in this directory (`index.html`, `*.html`, `.nojekyll`, and `assets/`) — or push via Git:
   ```bash
   git init
   git add .
   git commit -m "Add birthday keepsake website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. After 1–2 minutes, GitHub will give you a live link (`https://<your-username>.github.io/<your-repo>/`) that opens smoothly on mobile and desktop!
