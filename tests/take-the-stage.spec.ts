import { expect, test } from '@playwright/test';

// The deck only animates while the browser tab is visible.
test.describe.configure({ mode: 'default' });

test.use({
  reducedMotion: 'no-preference',
  viewport: { width: 1100, height: 430 },
});

test('the embedded deck animates when each slide comes into view', async ({
  page,
}) => {
  await page.goto('/take-the-stage/');
  const embed = page.locator('iframe.take-the-stage__deck');
  const deck = embed.contentFrame();
  const active = deck.locator('#slideshow .slidev-page-active');
  const visible = active.locator('.deck-paper[data-slide-visible]');
  const signature = active.locator('.dom-lee-mark');
  const coverArt = active.locator('.cover-illustration');
  const coverInk = coverArt.locator('svg .dm-notebook-sketch-line');

  await expect(coverInk.first()).toBeAttached();

  await expect(signature).toHaveAttribute('data-animate', 'false');
  await expect(visible).toHaveCount(0);
  await expect(coverArt).toHaveCSS('animation-name', 'none');
  await expect(coverInk.first()).toHaveCSS('stroke-dasharray', 'none');

  await embed.evaluate((iframe) => iframe.scrollIntoView({ block: 'center' }));
  await expect(visible).toHaveCount(1);
  await expect(signature).toHaveAttribute('data-animate', 'true');
  await expect(coverArt).toHaveCSS('animation-name', 'cover-settle');
  await expect(coverInk.first()).toHaveCSS('animation-name', 'sketch-draw');

  await embed.focus();
  await page.keyboard.press('ArrowDown');
  const heading = visible.locator('.slide-heading');
  await expect(heading).toHaveCSS('animation-name', 'paper-rise');
  await expect(heading).toHaveCSS('animation-fill-mode', 'backwards');

  await expect(
    deck.locator('[data-folio="cover"] .dom-lee-mark')
  ).toHaveAttribute('data-animate', 'false');

  await page.keyboard.press('ArrowUp');
  await expect(visible.locator('.dom-lee-mark')).toHaveAttribute(
    'data-animate',
    'true'
  );
  await expect(coverArt).toHaveCSS('animation-name', 'cover-settle');
  await expect(coverInk.first()).toHaveCSS('animation-name', 'sketch-draw');

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(signature).toHaveAttribute('data-animate', 'false');
  await expect(coverArt).toHaveCSS('animation-name', 'none');
  await expect(coverInk.first()).toHaveCSS('stroke-dasharray', 'none');
});

test('the cover switches tiles and makes a window fullscreen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.install();
  await page.goto('/take-the-stage/');
  const deck = page.locator('iframe.take-the-stage__deck').contentFrame();
  const cover = deck.locator(
    '#slideshow .slidev-page-active .deck-paper[data-slide-visible]'
  );
  const windows = cover.locator('.laptop-window');
  const notes = cover.locator('.laptop-window--notes');

  await expect(windows).toHaveCount(3);
  await expect(notes).toHaveAttribute('width', '56');
  await expect(notes).toHaveAttribute('x', '153', { timeout: 9000 });
  await expect(notes).toHaveAttribute('width', '90');
  await expect(notes).toHaveAttribute('width', '161', { timeout: 5000 });
  await expect(notes).toHaveAttribute('x', '85');
  await expect(cover.locator('.laptop-window--editor')).toHaveAttribute(
    'opacity',
    '0'
  );
  const fullscreen = await notes
    .locator('rect')
    .first()
    .evaluate((rect) => {
      const frame = (rect as SVGGraphicsElement).getBBox();
      return { width: frame.width, height: frame.height };
    });
  expect(fullscreen).toEqual({ width: 161, height: 65 });

  await cover.getByRole('button', { name: 'Pause window motion' }).click();
  await expect(
    cover.getByRole('button', { name: 'Play window motion' })
  ).toBeVisible();
  await page.clock.fastForward(4000);
  await expect(notes).toHaveAttribute('width', '161');
  await cover.getByRole('button', { name: 'Play window motion' }).click();
  await expect(
    cover.getByRole('button', { name: 'Pause window motion' })
  ).toBeVisible();
});

test('the paper sketches and cards run pausable idle motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/take-the-stage/deck/#/2');
  for (const number of [2, 3, 5, 6, 7, 8, 9, 10, 11, 12]) {
    await page.evaluate((slide) => {
      location.hash = '/' + slide;
    }, number);
    const active = page.locator(
      `#slideshow .slidev-page-active[data-slidev-no="${number}"] .deck-paper[data-slide-visible]`
    );
    const part = active.locator('[data-idle-part]').first();
    await expect(part).toBeAttached();
    await expect(part).not.toHaveCSS('animation-name', 'none');
    await expect(part).toHaveCSS('animation-play-state', 'running');
  }

  const active = page.locator('#slideshow .slidev-page-active');
  const motion = active.locator('[data-idle-part]').first();
  await active
    .getByRole('button', { name: 'Pause illustration motion' })
    .click();
  await expect(motion).toHaveCSS('animation-play-state', 'paused');
  await active
    .getByRole('button', { name: 'Play illustration motion' })
    .click();
  await expect(motion).toHaveCSS('animation-play-state', 'running');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(motion).toHaveCSS('animation-name', 'none');
  await expect(
    active.getByRole('button', { name: 'Pause illustration motion' })
  ).toHaveCount(0);
});

test('Vim navigation demonstrates each direction and responds to the movement keys', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/take-the-stage/deck/#/4');
  const slide = page.locator(
    '#slideshow .slidev-page-active[data-slidev-no="4"]'
  );
  const diagram = slide.locator(
    '.deck-paper[data-slide-visible] .vim-navigation'
  );
  const cursor = diagram.locator('.vim-editor-caret');

  await expect(
    diagram.getByRole('heading', { name: 'Vim navigation' })
  ).toBeVisible();
  for (const [key, direction, row, column] of [
    ['h', 'left', '2', '9'],
    ['j', 'down', '3', '9'],
    ['k', 'up', '2', '9'],
    ['l', 'right', '2', '10'],
  ]) {
    const button = diagram.getByRole('button', {
      name: `${key}, move ${direction}`,
    });
    await expect(button).toHaveAttribute('data-active', '');
    await expect(cursor).toHaveAttribute('data-row', row);
    await expect(cursor).toHaveAttribute('data-column', column);
  }

  await page.keyboard.press('j');
  await expect(cursor).toHaveAttribute('data-row', '3');
  await expect(
    diagram.getByRole('button', { name: 'Play Vim demo' })
  ).toBeVisible();
  await diagram.getByRole('button', { name: 'l, move right' }).click();
  await expect(cursor).toHaveAttribute('data-column', '11');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(
    diagram.getByRole('button', { name: 'Play Vim demo' })
  ).toHaveCount(0);
  await page.keyboard.press('k');
  await expect(cursor).toHaveAttribute('data-row', '2');
  await expect(cursor).toHaveCSS('transition-duration', '0s');
});
