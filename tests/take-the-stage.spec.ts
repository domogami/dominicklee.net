import { expect, test } from '@playwright/test';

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
