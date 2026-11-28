import { expect, test, type Page } from '@playwright/test';
import { weatherFixture, weatherNow } from './weather-fixture';
import { SEATTLE } from '../app/weather/model';

const kyoto = {
  name: 'Kyoto',
  region: 'Kyoto',
  country: 'JP',
  latitude: 35.021,
  longitude: 135.754,
};

async function openWeather(
  page: Page,
  saved = false,
  alert = false,
  alertGate?: Promise<void>
) {
  await page.clock.setFixedTime(weatherNow);
  if (saved)
    await page.addInitScript(
      ({ seattle, kyoto }) =>
        localStorage.setItem(
          'weather-journal:preferences:v1',
          JSON.stringify({
            place: seattle,
            favorites: [seattle, kyoto],
            units: 'us',
            theme: 'light',
            motion: false,
          })
        ),
      { seattle: SEATTLE, kyoto }
    );
  await page.route('**/weather/api?*', (route) =>
    route.fulfill({ json: weatherFixture() })
  );
  await page.route('**/weather/alerts?*', async (route) => {
    await alertGate;
    await route.fulfill({
      json: {
        status: 'ok',
        alerts: alert
          ? [{ event: 'Dense Fog Advisory', description: 'Fixture guidance.' }]
          : [],
      },
    });
  });
  await page.goto('/weather/');
  await expect(page.locator('.current-temperature')).toHaveText('64°');
  await page.evaluate(() => document.fonts.ready);
}

async function dashboardBounds(page: Page) {
  const rail = (await page.locator('.pocket-nav').boundingBox())!;
  const today = (await page.locator('.weather-today-page').boundingBox())!;
  const week = (await page.locator('#overview-week').boundingBox())!;
  expect(rail.x + rail.width).toBe(page.viewportSize()!.width);
  expect(rail.y).toBe(0);
  expect(rail.height).toBe(page.viewportSize()!.height);
  expect(today.x + today.width).toBeLessThanOrEqual(rail.x);
  expect(week.x).toBeGreaterThanOrEqual(today.x + today.width);
  expect(week.y).toBeCloseTo(today.y, 0);
  expect(week.x + week.width).toBeLessThanOrEqual(rail.x);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollHeight))
    .toBeLessThanOrEqual(page.viewportSize()!.height + 1);
  await expect(page.getByRole('tablist')).toHaveAttribute(
    'aria-orientation',
    'vertical'
  );
  await expect(page.locator('.forecast-glance-items button')).toHaveCount(6);
  await expect(page.locator('.forecast-glance')).toContainText('Next hours');
  await expect(
    page.getByRole('button', { name: 'Show daily forecast' })
  ).toHaveCount(0);
  await expect(page.locator('.weather-scroll-cue')).toBeHidden();
  await expect(page.locator('#overview-week .forecast-day')).toHaveCount(7);
  await expect(
    page.locator('#overview-week').getByRole('button', {
      name: '10 days',
      exact: true,
    })
  ).toBeInViewport({ ratio: 1 });
  await expect(
    page.locator('#overview-week').getByRole('button', {
      name: 'Explore the weekly graph',
      exact: true,
    })
  ).toBeInViewport({ ratio: 1 });
  for (const low of await page.locator('#overview-week .temp-low').all()) {
    await expect(low).toBeInViewport({ ratio: 1 });
    const box = (await low.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(week.x);
    expect(box.x + box.width).toBeLessThanOrEqual(week.x + week.width);
  }
  for (const card of await page.locator('.forecast-glance-items button').all())
    await expect(card).toBeInViewport({ ratio: 1 });
}

test.describe('Duo adaptive weather notebook', () => {
  test.use({ serviceWorkers: 'block', reducedMotion: 'reduce' });

  for (const height of [585, 620])
    test(`the open screen shows current weather, six hours and all seven days at 951x${height}`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width: 951, height });
      await openWeather(page);
      await dashboardBounds(page);
      await page.screenshot({
        path: info.outputPath(`duo-open-${height}.png`),
        animations: 'disabled',
      });
      const hours = page.locator('.forecast-glance-items button');
      await hours.nth(2).click();
      await expect(hours.nth(2)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.current-temperature')).toHaveAccessibleName(
        /^Forecast temperature/
      );
      await page.getByRole('button', { name: 'Next six hours' }).click();
      await expect(hours.first()).toHaveAccessibleName(/6:00 PM/);
      await page.getByRole('button', { name: 'Previous six hours' }).click();
      await expect(hours.nth(2)).toHaveAttribute('aria-pressed', 'true');
      const day = page.locator('#overview-week .forecast-day').nth(2);
      await day.locator('summary').click();
      await expect(day).toHaveAttribute('open');
      await day.getByRole('button', { name: 'See this day' }).click();
      await expect(page.locator('.current-temperature')).toHaveAccessibleName(
        'Daily forecast high 75°, low 57°'
      );
      await expect(page.locator('.current-temperature')).toBeInViewport();
      await page
        .getByRole('button', { name: 'Back to now', exact: true })
        .click();
      await expect(page.locator('.current-temperature')).toHaveText('64°');
    });

  test('daily rows scroll only when the selected range or details need the space', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 951, height: 585 });
    await openWeather(page);
    const week = page.locator('#overview-week');
    const rows = week.locator('.forecast-day');
    const range = () =>
      week.getByRole('button', { name: /^(7|10) days$/, exact: true });
    await dashboardBounds(page);
    await expect(range()).toHaveAccessibleName('10 days');
    await expect(range()).toHaveAttribute('aria-expanded', 'false');
    await range().click();
    await expect(rows).toHaveCount(10);
    await expect(range()).toHaveAccessibleName('7 days');
    await expect(range()).toHaveAttribute('aria-expanded', 'true');
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight)
    ).toBeGreaterThan(585);
    await rows.last().locator('summary').scrollIntoViewIfNeeded();
    await expect(rows.last().locator('summary')).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
    expect(
      await page.locator('#weather-panel-now').evaluate((el) => el.scrollTop)
    ).toBe(0);
    await range().click();
    await expect(rows).toHaveCount(7);
    await dashboardBounds(page);
    const first = rows.first();
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open');
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight)
    ).toBeGreaterThan(585);
    await first.locator('summary').click();
    await expect(first).not.toHaveAttribute('open');
    await dashboardBounds(page);
    await page.setViewportSize({ width: 951, height: 900 });
    await range().click();
    await expect(rows).toHaveCount(10);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollHeight))
      .toBeLessThanOrEqual(901);
    for (const summary of await rows.locator('summary').all())
      await expect(summary).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => getComputedStyle(document.body).overflowY)
    ).toBe('visible');
  });

  test('rail honors asymmetric safe areas with saved cities and an alert', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 951, height: 585 });
    await openWeather(page, true, true);
    await page.locator('.pocket-app').evaluate((el) => {
      const s = (el as HTMLElement).style;
      s.setProperty('--pocket-safe-left', '26px');
      s.setProperty('--pocket-safe-right', '12px');
      s.setProperty('--pocket-safe-top', '20px');
      s.setProperty('--pocket-safe-bottom', '21px');
    });
    await expect
      .poll(
        async () => (await page.locator('.pocket-nav').boundingBox())!.width
      )
      .toBe(100);
    await page.evaluate(() => new Promise(requestAnimationFrame));
    await dashboardBounds(page);
    const rail = page.locator('.pocket-nav');
    for (const tab of await rail.getByRole('tab').all()) {
      const box = (await tab.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(851);
      expect(box.x + box.width).toBeLessThanOrEqual(951 - 12);
      expect(box.y).toBeGreaterThanOrEqual(20);
      expect(box.y + box.height).toBeLessThanOrEqual(585 - 21);
      await expect(tab).toBeInViewport({ ratio: 1 });
    }
    expect(
      await rail.evaluate((el) =>
        parseFloat(getComputedStyle(el).paddingBottom)
      )
    ).toBe(28);
    const header = (await page.locator('.pocket-header').boundingBox())!;
    // The paper rule is full bleed; interactive content respects the inset.
    expect(header.x).toBe(0);
    expect(
      (await page.locator('.pocket-home').boundingBox())!.x
    ).toBeGreaterThanOrEqual(26);
    expect(header.x + header.width).toBeLessThanOrEqual(851);
    const settings = (await page
      .getByRole('button', { name: 'Weather settings' })
      .boundingBox())!;
    expect(settings.x + settings.width).toBeLessThanOrEqual(851);
    await expect(
      page.getByRole('button', { name: /Dense Fog Advisory/ })
    ).toBeVisible();
    await page.getByRole('button', { name: 'Next saved city' }).click();
    await expect(page.locator('.weather-place')).toContainText('Kyoto');
    // US advisories cannot follow a saved city outside NWS coverage.
    await expect(page.locator('.weather-alert-strip')).toHaveCount(0);
  });

  test('an advisory arriving after the forecast remeasures chrome without clipping the dashboard', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 951, height: 620 });
    let releaseAlert!: () => void;
    const gate = new Promise<void>((resolve) => {
      releaseAlert = resolve;
    });
    await openWeather(page, true, true, gate);
    await expect(page.locator('.weather-alert-strip')).toHaveCount(0);
    await dashboardBounds(page);
    const before = await page
      .locator('main.pocket-frame')
      .evaluate((el) =>
        parseFloat(
          (el as HTMLElement).style.getPropertyValue('--pocket-chrome-height')
        )
      );
    releaseAlert();
    await expect(
      page.getByRole('button', { name: /Dense Fog Advisory/ })
    ).toBeVisible();
    await expect
      .poll(() =>
        page.locator('main.pocket-frame').evaluate((el) => {
          const measured = parseFloat(
            (el as HTMLElement).style.getPropertyValue('--pocket-chrome-height')
          );
          const actual = Math.ceil(
            el.querySelector('.pocket-body')!.getBoundingClientRect().top +
              scrollY
          );
          return measured === actual && measured > 0;
        })
      )
      .toBe(true);
    const after = await page
      .locator('main.pocket-frame')
      .evaluate((el) =>
        parseFloat(
          (el as HTMLElement).style.getPropertyValue('--pocket-chrome-height')
        )
      );
    expect(after).toBeGreaterThan(before);
    await dashboardBounds(page);
  });

  test('rotation preserves city, selected forecast, active tab and keyboard navigation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 385, height: 571 });
    await openWeather(page, true);
    await page.getByRole('button', { name: 'Next saved city' }).click();
    await expect(page.locator('.weather-place')).toContainText('Kyoto');
    await page.locator('.forecast-glance-items button').nth(2).click();
    await expect(page.locator('.current-temperature')).toHaveAccessibleName(
      'Daily forecast high 75°, low 57°'
    );
    await page.setViewportSize({ width: 951, height: 620 });
    await expect(page.getByRole('tablist')).toHaveAttribute(
      'aria-orientation',
      'vertical'
    );
    await expect(page.locator('.weather-place')).toContainText('Kyoto');
    await expect(page.locator('.current-temperature')).toHaveAccessibleName(
      'Daily forecast high 75°, low 57°'
    );
    await expect(
      page.locator('#overview-week .forecast-day').nth(2)
    ).toHaveAttribute('data-selected', 'true');
    const now = page.getByRole('tab', { name: 'Now', exact: true });
    await now.focus();
    await now.press('ArrowDown');
    const hours = page.getByRole('tab', { name: 'Hours', exact: true });
    await expect(hours).toBeFocused();
    await expect(hours).toHaveAttribute('aria-selected', 'true');
    await page.setViewportSize({ width: 669, height: 867 });
    await expect(page.getByRole('tablist')).toHaveAttribute(
      'aria-orientation',
      'horizontal'
    );
    await expect(hours).toBeFocused();
    await expect(hours).toHaveAttribute('aria-selected', 'true');
    await hours.press('ArrowRight');
    await expect(
      page.getByRole('tab', { name: 'Week', exact: true })
    ).toBeFocused();
    await page.getByRole('tab', { name: 'Week', exact: true }).press('Home');
    await expect(now).toBeFocused();
    await expect(page.locator('.current-temperature')).toHaveAccessibleName(
      'Daily forecast high 75°, low 57°'
    );
    await expect(page.locator('.forecast-glance-items button')).toHaveCount(7);
    await page.setViewportSize({ width: 951, height: 585 });
    await expect(page.getByRole('tablist')).toHaveAttribute(
      'aria-orientation',
      'vertical'
    );
    await now.press('End');
    const details = page.getByRole('tab', { name: 'Details', exact: true });
    await expect(details).toBeFocused();
    await details.press('ArrowUp');
    await expect(
      page.getByRole('tab', { name: 'Week', exact: true })
    ).toBeFocused();
    await page.getByRole('tab', { name: 'Week', exact: true }).press('Home');
    await expect(now).toBeFocused();
  });

  for (const viewport of [
    { width: 669, height: 867 },
    { width: 594, height: 368 },
    { width: 385, height: 571 },
  ])
    test(`the ${viewport.width}x${viewport.height} window retains compact bottom navigation`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await openWeather(page);
      await expect(page.getByRole('tablist')).toHaveAttribute(
        'aria-orientation',
        'horizontal'
      );
      const nav = (await page.locator('.pocket-nav').boundingBox())!;
      expect(nav.y + nav.height).toBe(viewport.height);
      expect(nav.width).toBe(viewport.width);
      await expect(page.locator('.forecast-glance-items button')).toHaveCount(
        7
      );
      for (const low of await page
        .locator('.forecast-glance-items small')
        .all()) {
        await expect(low).toBeInViewport({ ratio: 1 });
        const box = (await low.boundingBox())!;
        expect(box.y + box.height).toBeLessThanOrEqual(nav.y + 1);
      }
      if (viewport.width === 594) {
        await page.locator('.forecast-glance-items button').nth(2).click();
        await expect(page.locator('.current-temperature')).toHaveAccessibleName(
          'Daily forecast high 75°, low 57°'
        );
        const back = page.getByRole('button', {
          name: 'Back to now',
          exact: true,
        });
        await expect(back).toBeInViewport({ ratio: 1 });
        for (const low of await page
          .locator('.forecast-glance-items small')
          .all()) {
          const box = (await low.boundingBox())!;
          await expect(low).toBeInViewport({ ratio: 1 });
          expect(box.y + box.height).toBeLessThanOrEqual(nav.y + 1);
        }
        const cue = (await back.boundingBox())!,
          art = (await page.locator('.weather-art-space').boundingBox())!;
        expect(cue.y + cue.height).toBeLessThanOrEqual(art.y + 1);
        await back.click();
        await expect(page.locator('.current-temperature')).toHaveText('64°');
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBeLessThanOrEqual(viewport.width);
    });
});

test.describe('Duo direct-touch navigation', () => {
  test.use({
    serviceWorkers: 'block',
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'no-preference',
  });

  test('a real tap activates each rail or bottom tab exactly once after resizing', async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 951, height: 585 });
    await page.addInitScript(() => {
      Object.defineProperty(HTMLInputElement.prototype, 'switch', {
        configurable: true,
        get() {
          return this.hasAttribute('switch');
        },
      });
      Object.defineProperty(navigator, 'vibrate', {
        configurable: true,
        value: undefined,
      });
      localStorage.setItem(
        'weather-journal:preferences:v1',
        JSON.stringify({ theme: 'dark', motion: true })
      );
      (window as any).weatherTabActivations = [];
      document.addEventListener(
        'click',
        (event) => {
          const button =
            event.target instanceof Element &&
            event.target.closest('button[role="tab"]');
          if (button) (window as any).weatherTabActivations.push(button.id);
        },
        true
      );
    });
    await openWeather(page);
    const activations: string[] = [];
    for (const step of [
      {
        width: 951,
        height: 585,
        top: 20,
        bottom: 21,
        left: 26,
        right: 12,
        label: 'Now',
        id: 'now',
        orientation: 'vertical',
      },
      {
        width: 844,
        height: 390,
        top: 20,
        bottom: 21,
        left: 26,
        right: 12,
        label: 'Hours',
        id: 'hours',
        orientation: 'vertical',
      },
      {
        width: 385,
        height: 571,
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        label: 'Now',
        id: 'now',
        orientation: 'horizontal',
      },
      {
        width: 951,
        height: 620,
        top: 20,
        bottom: 21,
        left: 26,
        right: 12,
        label: 'Week',
        id: 'week',
        orientation: 'vertical',
      },
      {
        width: 951,
        height: 585,
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        label: 'Hours',
        id: 'hours',
        orientation: 'vertical',
      },
    ]) {
      await page.setViewportSize({ width: step.width, height: step.height });
      await page.locator('.pocket-app').evaluate((el, step) => {
        for (const side of ['top', 'bottom', 'left', 'right'] as const)
          (el as HTMLElement).style.setProperty(
            `--pocket-safe-${side}`,
            `${step[side]}px`
          );
      }, step);
      await expect(page.getByRole('tablist')).toHaveAttribute(
        'aria-orientation',
        step.orientation
      );
      const rail = page.locator('.pocket-nav');
      // Native touch feedback injects this sibling only on capable touch
      // browsers. It must never turn into another flex item in the rail.
      await expect(rail.locator(':scope > .native-tap-layer')).toHaveCSS(
        'display',
        'contents'
      );
      await expect(page.locator('.pocket-nav-caption')).toHaveCount(0);
      if (step.orientation === 'vertical') {
        const layout = await rail.evaluate((el) => {
          const nav = el.getBoundingClientRect(),
            css = getComputedStyle(el),
            host = el
              .querySelector('.dm-nav-trail-host')!
              .getBoundingClientRect();
          return {
            above: host.top - nav.top - parseFloat(css.paddingTop),
            below: nav.bottom - host.bottom - parseFloat(css.paddingBottom),
            rows: Array.from(el.querySelectorAll('[role="tab"]')).map(
              (button) => ({
                button: button.getBoundingClientRect().toJSON(),
                icon: button
                  .querySelector('svg')!
                  .getBoundingClientRect()
                  .toJSON(),
                label: button
                  .querySelector(':scope > span')!
                  .getBoundingClientRect()
                  .toJSON(),
              })
            ),
          };
        });
        expect(layout.above).toBeGreaterThanOrEqual(0);
        expect(layout.below).toBeGreaterThanOrEqual(0);
        expect(Math.abs(layout.above - layout.below)).toBeLessThanOrEqual(1);
        for (const [index, row] of layout.rows.entries()) {
          expect(row.button.height).toBe(60);
          expect(row.icon.height).toBeGreaterThanOrEqual(20);
          expect(row.label.height).toBeGreaterThanOrEqual(18);
          expect(row.icon.top).toBeGreaterThanOrEqual(row.button.top);
          expect(row.icon.bottom).toBeLessThanOrEqual(row.label.top);
          expect(row.label.bottom).toBeLessThanOrEqual(row.button.bottom);
          expect(row.icon.left).toBeGreaterThanOrEqual(row.button.left);
          expect(row.icon.right).toBeLessThanOrEqual(row.button.right);
          expect(row.label.left).toBeGreaterThanOrEqual(row.button.left);
          expect(row.label.right).toBeLessThanOrEqual(row.button.right);
          if (index)
            expect(row.button.top).toBeGreaterThanOrEqual(
              layout.rows[index - 1].button.bottom
            );
        }
      }
      const button = page.getByRole('tab', { name: step.label, exact: true });
      await expect(button).toBeInViewport({ ratio: 1 });
      const box = (await button.boundingBox())!;
      const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      await expect
        .poll(() =>
          page.evaluate(
            ({ x, y }) =>
              document
                .elementFromPoint(x, y)
                ?.getAttribute('data-native-tap-label'),
            point
          )
        )
        .toBe(step.label);
      await page.touchscreen.tap(point.x, point.y);
      await expect(button).toHaveAttribute('aria-selected', 'true');
      await expect
        .poll(() => button.evaluate((el) => getComputedStyle(el).outlineStyle))
        .toBe('none');
      activations.push(`weather-tab-${step.id}`);
      await expect
        .poll(() => page.evaluate(() => (window as any).weatherTabActivations))
        .toEqual(activations);
      if (step.id === 'now' && step.orientation === 'vertical') {
        await expect(page.locator('.weather-journal')).toHaveAttribute(
          'data-theme',
          'dark'
        );
        await page.screenshot({
          path: info.outputPath('duo-native-dark-951x585.png'),
          animations: 'disabled',
        });
      }
    }
    const hours = page.getByRole('tab', { name: 'Hours', exact: true });
    await hours.press('ArrowDown');
    const week = page.getByRole('tab', { name: 'Week', exact: true });
    await expect(week).toBeFocused();
    await expect(week).toHaveAttribute('aria-selected', 'true');
    await expect
      .poll(() => week.evaluate((el) => getComputedStyle(el).outlineStyle))
      .toBe('dashed');
  });
});
