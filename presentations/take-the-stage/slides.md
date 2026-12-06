---
theme: default
presenter: dev
editor: false
wakeLock: dev
mcp: false
title: My Mac, remapped
favicon: /brand/domino-ui-logo.svg
aspectRatio: 16/9
canvasWidth: 1100
fonts:
  provider: none
colorSchema: light
transition: fade
layout: paper
tone: hybrid
class: cover-slide
---

<div class="slide-body cover-grid">
  <div class="cover-copy">
    <CoverSignature />
    <p class="eyebrow">A tour of my Mac setup</p>
    <h1>My Mac,<br/>remapped</h1>
    <p class="lede">My optimized workflow, windows, vim, and notes</p>
  </div>
  <CoverLaptop />
</div>

---
title: My Over-Engineered Workflow
layout: paper
tone: light
---

<div class="slide-body split">
  <div>
    <div class="slide-heading">
      <h1>My workflow</h1>
    </div>
    <ul class="demo-list">
      <li><strong>Eliminate the mouse!</strong> Keyboard is all I need</li>
      <li><strong>Arrange windows</strong> and see what’s running</li>
      <li><strong>Write in Obsidian</strong> and share selected notes</li>
    </ul>
  </div>
  <SlideIdle class="slide-illustration animated-illustration">
    <SketchArt name="compass" tone="light" />
  </SlideIdle>
</div>

---
title: Vim in the editor and browser
layout: paper
tone: hybrid
---

<SlideIdle class="slide-body card-idle-motion">
  <div class="slide-heading">
    <h1>Vim in the editor and browser</h1>
    <p class="lede">The same keyboard habits in two places.</p>
  </div>
  <div class="tool-grid">
    <article class="paper-card">
      <div class="tool-lockup"><ToolMark name="vim" /><h2>Vim</h2></div>
      <p>Move through text and edit whole phrases.</p>
      <p><kbd data-idle-part>ciw</kbd> changes the word under the cursor.</p>
    </article>
    <article class="paper-card" v-click>
      <div class="tool-lockup"><ToolMark name="vimium" /><h2>Vimium C</h2></div>
      <p>Follow links and find open tabs.</p>
      <p><kbd data-idle-part>f</kbd> shows link hints. <kbd class="idle-key-last" data-idle-part>T</kbd> searches tabs.</p>
    </article>
  </div>
</SlideIdle>

---
title: Vim navigation
layout: paper
tone: dark
---

<VimNavigation />

---
title: VIM ALL THE THINGS
layout: paper
tone: dark
class: demo-slide
---

<div class="slide-body demo-grid">
  <div class="demo-copy">
    <p class="eyebrow"><span class="cue-dot"></span> Screen share</p>
    <h1>VIM ALL THE THINGS</h1>
    <ul class="demo-list">
      <li>Scroll with Vim</li>
      <li>Open a link with Vimium C</li>
    </ul>
  </div>
  <SlideIdle class="demo-illustration animated-illustration">
    <SketchArt name="keyboard" tone="dark" />
  </SlideIdle>
</div>

---
title: Window Managment is Cool :O
layout: paper
tone: light
---

<SlideIdle class="slide-body card-idle-motion">
  <div class="slide-heading">
    <h1>Window Managment is Cool :O</h1>
    <p class="lede">AeroSpace places the windows. SketchyBar shows what I want to see.</p>
  </div>
  <div class="tool-grid">
    <article class="paper-card">
      <div class="tool-lockup"><ToolMark name="aerospace" /><h2>AeroSpace</h2></div>
      <CardIdleCue name="tiles" />
      <p>Tile windows and switch workspaces with shortcuts.</p>
    </article>
    <article class="paper-card" v-click>
      <div class="tool-lockup"><ToolMark name="sketchybar" /><h2>SketchyBar</h2></div>
      <CardIdleCue name="bar" />
      <p>Give workspace context and system stats a place in the menu bar.</p>
    </article>
  </div>
</SlideIdle>

---
title: My desktop in motion
layout: paper
tone: dark
class: demo-slide
---

<div class="slide-body demo-grid">
  <div class="demo-copy">
    <p class="eyebrow"><span class="cue-dot"></span> Screen share</p>
    <h1>My desktop in motion</h1>
    <ul class="demo-list">
      <li>Tile two windows</li>
      <li>Switch workspaces</li>
      <li>Read the menu bar</li>
    </ul>
  </div>
  <SlideIdle class="demo-illustration animated-illustration">
    <SketchArt name="window-tiles" tone="dark" />
  </SlideIdle>
</div>

---
title: What I can measure
layout: paper
tone: hybrid
---

<SlideIdle class="slide-body card-idle-motion">
  <div class="slide-heading">
    <p class="eyebrow">Example metrics</p>
    <h1>What I can measure</h1>
  </div>
  <div class="stats-grid">
    <article class="paper-card">
      <p class="stat-value">—</p>
      <h2>Workspace setup</h2>
      <CardIdleCue name="clock" />
      <p>Seconds to get two apps ready.</p>
    </article>
    <article class="paper-card">
      <p class="stat-value">—</p>
      <h2>Note lookup</h2>
      <CardIdleCue name="clock" />
      <p>Seconds to open a known note.</p>
    </article>
    <article class="paper-card">
      <p class="stat-value">—</p>
      <h2>System reading</h2>
      <CardIdleCue name="meter" />
      <p>CPU usage during the demo.</p>
    </article>
  </div>
</SlideIdle>

---
title: Where I keep my notes
layout: paper
tone: light
---

<div class="slide-body split">
  <div>
    <div class="slide-heading">
      <div class="note-tool"><ToolMark name="obsidian" /><p class="eyebrow">Obsidian</p></div>
      <h1>Where I keep my notes</h1>
      <p class="lede">My vault is where I write, link related notes, and pick what I want to share.</p>
    </div>
    <ul class="demo-list">
      <li>One note I come back to</li>
      <li>One link that helps me find the thread</li>
    </ul>
  </div>
  <SlideIdle class="slide-illustration animated-illustration">
    <SketchArt name="notebook" tone="light" />
  </SlideIdle>
</div>

---
title: How selected notes go public
layout: paper
tone: hybrid
---

<SlideIdle class="slide-body card-idle-motion">
  <div class="slide-heading">
    <h1>How selected notes go public</h1>
    <p class="lede">My Obsidian plugin works with GitHub Actions to publish the notes I choose.</p>
  </div>
  <ol class="pipeline">
    <li class="paper-card">
      <h2>Obsidian vault</h2>
      <CardIdleCue name="publish" />
      <p>I choose what to share.</p>
    </li>
    <li class="paper-card" v-click>
      <h2>My plugin</h2>
      <CardIdleCue name="publish" />
      <p>Handles the selected notes.</p>
    </li>
    <li class="paper-card" v-click>
      <h2>GitHub Actions <ToolMark name="actions" /></h2>
      <CardIdleCue name="publish" />
      <p>Runs the publishing workflow.</p>
    </li>
    <li class="paper-card" v-click>
      <h2>Public site</h2>
      <CardIdleCue name="publish" />
      <p>Readers get a page they can open.</p>
    </li>
  </ol>
</SlideIdle>

---
title: One note, from vault to web
layout: paper
tone: dark
class: demo-slide
---

<div class="slide-body demo-grid">
  <div class="demo-copy">
    <p class="eyebrow"><span class="cue-dot"></span> Screen share</p>
    <h1>One note, from vault to web</h1>
    <ul class="demo-list">
      <li>Open a shareable note in Obsidian</li>
      <li>Show a completed workflow run</li>
      <li>Open the published page</li>
    </ul>
  </div>
  <SlideIdle class="demo-illustration animated-illustration">
    <SketchArt name="flight" tone="dark" />
  </SlideIdle>
</div>

---
title: Why spend 6 minutes when you can spend 6 hours
layout: paper
tone: light
---

<div class="slide-body split">
  <div>
    <div class="slide-heading">
      <h1>Why spend 6 minutes... <br/>When you can spend 6 hours</h1>
      <p class="lede">It's fun to go down customiztion rabbitholes and optimizing every workflow! I would highly recommend</p>
    </div>
  </div>
  <SlideIdle class="slide-illustration animated-illustration">
    <SketchArt name="garden" tone="light" />
  </SlideIdle>
</div>
