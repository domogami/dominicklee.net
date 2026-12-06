# Take The Stage

This package owns the public edition of **My Mac, remapped**. It has its own Slidev and Vue dependencies, fonts, artwork, and styles. The website embeds its static build from `/take-the-stage/deck/` at `/take-the-stage`. Hash links keep direct slide URLs portable across static hosts.

Edit `slides.md` to update the public slides. Keep personal presenter notes in your standalone local Slidev deck. The public build omits notes and presenter mode.

The paper layout starts entrance motion when the active slide is at least half in view. Use `v-click` in the slide source for reveals you want to advance manually.

SVGs in `assets/sketches` draw their ink paths using the same visibility trigger. Set `--dm-sketch-step` on a path to control when it starts drawing. Each slide begins its idle loop after the entrance animation, with a pause control beside the artwork or cards.

```sh
npm ci
npm run dev
npm run build
```

Development uses [localhost:3030](http://localhost:3030/). The build writes to the parent website’s `public/take-the-stage/deck/` directory. The generated files are rebuilt for deployment.

## Artwork

- The original Dom.Lee mark, bundled fonts, and theme-specific sketchbook artwork come from Domino UI. `public/brand/fonts` retains the font notices. [Domino UI](https://ui.dominicklee.net/)
- The slides use five original Sketchbook drawings plus editable laptop and window illustrations. The source SVGs are in `assets/sketches`.
- Tool marks come from Vim, Vimium C, an installed AeroSpace app, Obsidian’s brand kit, and Simple Icons for GitHub Actions. Notices are in `public/tool-marks`. [Vim](https://github.com/vim/vim/blob/master/runtime/vimlogo.svg) · [Vimium C](https://github.com/gdh1995/vimium-c/blob/master/icons/icon128.png) · [AeroSpace](https://github.com/nikitabobko/AeroSpace) · [Obsidian](https://obsidian.md/brand) · [Simple Icons](https://simpleicons.org/)
