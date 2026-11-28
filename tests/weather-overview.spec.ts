import { test, expect } from '@playwright/test';
import { weatherFixture, weatherNow } from './weather-fixture';

for (const width of [320, 390, 768, 1440]) {
  test(`the full week shares the Now view at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.setFixedTime(weatherNow);
    await page.route('**/weather/api?*', (r) =>
      r.fulfill({ json: weatherFixture() })
    );
    await page.route('**/weather/alerts?*', (r) =>
      r.fulfill({ json: { status: 'ok', alerts: [] } })
    );
    await page.goto('/weather/');
    await expect(page.locator('.current-temperature')).toHaveText('64°');
    await page.evaluate(() => document.fonts.ready);
    const panel = page.locator('#weather-panel-now');
    const week = page.locator('#overview-week');
    await expect(week.locator('.forecast-day')).toHaveCount(7);
    expect(
      await page.evaluate(() => getComputedStyle(document.body).overflowY)
    ).toBe('visible');
    const today = (await page.locator('.weather-today-page').boundingBox())!;
    const weekBox = (await week.boundingBox())!;
    if (width >= 800) {
      expect(weekBox.x).toBeGreaterThanOrEqual(today.x + today.width);
      expect(weekBox.y).toBeCloseTo(today.y, 0);
      for (const low of await week.locator('.temp-low').all())
        await expect(low).toBeInViewport({ ratio: 1 });
    } else {
      expect(weekBox.y).toBeGreaterThanOrEqual(today.y + today.height);
    }
    await page.screenshot({
      path: info.outputPath(`weather-today-${width}.png`),
      animations: 'disabled',
    });
    if (width < 800)
      await page
        .getByRole('button', { name: 'The week ahead', exact: true })
        .click();
    else await expect(page.locator('.weather-scroll-cue')).toBeHidden();
    await expect(
      week.getByRole('heading', { name: 'The week ahead' })
    ).toBeInViewport();
    await expect(
      page.getByRole('tab', { name: 'Now', exact: true })
    ).toHaveAttribute('aria-selected', 'true');
    const nav = page.locator('.pocket-nav');
    expect(
      (await nav.boundingBox())!.y + (await nav.boundingBox())!.height
    ).toBe(844);
    const day = week.locator('.forecast-day').nth(2);
    await day.locator('summary').click();
    await expect(day).toHaveAttribute('open');
    await day.getByRole('button', { name: 'See this day' }).click();
    await expect(page.locator('.current-temperature')).toBeInViewport();
    await expect(
      page.getByRole('button', { name: 'Back to now', exact: true })
    ).toBeVisible();
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight)
    );
    await page.screenshot({
      path: info.outputPath(`weather-week-${width}.png`),
      animations: 'disabled',
    });
    // The full rows are real scroll content, not a second hidden tab or overlay.
    await week
      .getByRole('button', { name: 'Explore the weekly graph' })
      .click();
    await expect(
      page.getByRole('slider', { name: 'Select forecast day' })
    ).toBeVisible();
    await expect(page.locator('[id="week-title"]')).toHaveCount(1);
    await expect(page.locator('#overview-week')).toHaveCount(0);
  });
}
