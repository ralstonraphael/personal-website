import { test, expect } from '@playwright/test';

for (const width of [320, 390, 768, 1440]) {
  test('portfolio at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Ralston Raphael/);
    await expect(page.locator('a[href*="roblox.com/games/"]')).toHaveCount(2);
    await expect(page.locator('a[href*="tiktok.com/@oddblockstudios"]').first()).toBeVisible();
    await page.locator('#theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('#depth').press('ArrowRight');
    await expect(page.locator('#depth')).toHaveValue('51');
    await page.locator('#experience details').first().locator('summary').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const profile = await (await page.request.get('/profile.json')).json();
    expect(profile.pendingClaims).toBeUndefined();
  });
}
test('a regression must be revised before approval', async ({ page }) => {
  await page.goto('/#ramp');
  const press = (name) => page.getByRole('button', { name, exact: true }).click();
  const demo = page.locator('skill-replay');
  await expect(page.locator('#ramp a[href="https://ramp.com/glass"]')).toContainText('Glass');
  await expect(page.locator('#ramp')).toContainText('Langfuse');
  await expect(page.locator('#ramp')).toContainText('Dojo');
  await expect(page.locator('#ramp-title')).toContainText('Telemetry');
  await expect(page.locator('#ramp .byline')).toContainText('In production');
  await expect(page.locator('#ramp .project-copy')).toContainText('1,200 laptops');
  await expect(demo.locator('[data-trace]:visible')).toContainText('Accepted');
  await press('Session B');
  await expect(demo.locator('[data-trace]:visible')).toContainText('Corrected');
  await press('Explore the skills prototype');
  await expect(demo.locator('.pattern').first()).toContainText('Invented deadline');
  await press('Failures');
  await expect(demo.locator('.pattern').first()).toContainText('Misspelled nickname');
  await expect(demo.locator('.pattern').first()).toContainText('1 laptop');
  await press('Laptops');
  await expect(demo.locator('.pattern').first()).toContainText('12 laptops');
  await press('Open owner alert');
  await expect(demo.locator('.phase:visible')).toContainText('Meeting notes');
  await press('Review suggested fix');
  await page.locator('input[value=blank]').check();
  await press('Test on 3 notes');
  await expect(page.locator('[data-score]')).toHaveText('2 of 3 correct');
  await expect(page.getByRole('button', { name: 'Approve rule' })).toHaveCount(0);
  await expect(page.locator('skill-replay')).toContainText('Friday');
  await press('Change rule');
  await page.locator('input[value=explicit]').check();
  await press('Test on 3 notes');
  await press('Approve rule');
  await expect(page.locator('[data-outcome]')).toContainText('approved');
  await press('Start over');
  await expect(demo.locator('[data-trace]:visible')).toContainText('Accepted');
  await press('Explore the skills prototype');
  await expect(demo.getByRole('button', { name: 'Laptops' })).toHaveAttribute('aria-pressed', 'true');
});
test('keyboard navigation on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 812 });
  await page.goto('/');
  await page.locator('#menu').press('Enter');
  await expect(page.locator('#nav a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu')).toBeFocused();
  await expect(page.locator('#nav')).toBeHidden();
});
test('portfolio topics, theme continuity and local-only search', async ({ page }) => {
  const sent = [];
  page.on('request', (req) => {
    if (req.method() === 'POST') sent.push(req.url());
  });
  await page.goto('/');
  await page.locator('#theme').click();
  await page.getByText('Ask about me').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (const [query, phrase] of [
    ['How does he use AI today to build Roblox games?', 'Oddblock'],
    ['What is the Depth Method?', 'depth map'],
    ['What did he build for Glass?', 'Langfuse'],
    ['Did he use Langfuse at Ramp?', 'Glass'],
    ['Why did Dojo need a maintenance loop?', 'GitHub'],
    ['What is the self-improving skill loop?', 'prototype'],
    ['How does outlining help?', 'silhouette'],
    ['What is an exploded diagram?', 'parts'],
    ['Does he use Luau at Oddblock?', 'Luau'],
  ]) {
    await expect(page.locator('#ask-btn')).toBeEnabled();
    await page.locator('#question').fill(query);
    await page.locator('#question').press('Enter');
    await expect(page.locator('#answer')).toContainText(phrase);
  }
  expect(sent).toEqual([]);
});

test('motion preference and interactive work on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto('/');
  await page.locator('#motion').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await page.locator('.jump a[href="#ramp"]').click();
  for (const name of [
    'Explore the skills prototype',
    'Open owner alert',
    'Review suggested fix',
    'Test on 3 notes',
    'Approve rule',
    'Start over',
  ]) {
    await page.getByRole('button', { name, exact: true }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
  await page.locator('.jump a[href="#method"]').click();
  await page.getByRole('button', { name: '3D point cloud' }).click();
  await expect(page.locator('radio-depth .count')).not.toBeEmpty();
  await page.locator('radio-depth canvas').press('ArrowLeft');
  await page.getByRole('button', { name: 'Reset 3D view' }).click();
  await page.getByRole('button', { name: 'Split' }).click();
  await expect(page.locator('#depth')).toBeEnabled();
});
test('tutorial starts on request with captions and pauses offscreen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#videos');
  await page.locator('#more-tutorials > summary').click();
  const video = page.locator('#clip-icons video');
  await expect(page.locator('#motion')).toBeHidden();
  await expect(video).toHaveJSProperty('paused', true);
  await video.evaluate((v) => (v.muted = true));
  await page.locator('#clip-icons summary').click();
  await page.getByRole('button', { name: /Generate the new icon/ }).click();
  await expect.poll(() => video.evaluate((v) => v.textTracks[0]?.cues?.length)).toBe(14);
  await expect.poll(() => video.evaluate((v) => v.currentTime)).toBeGreaterThan(12.25);
  await page.locator('h1').scrollIntoViewIfNeeded();
  await expect(video).toHaveJSProperty('paused', true);
});

for (const width of [320, 1280]) {
  test('explore all three modeling skills at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#method');
    await page.getByRole('button', { name: 'Outlining', exact: true }).click();
    await expect(page.locator('#trace')).toBeVisible();
    await page.locator('#trace').press('Home');
    await expect(page.locator('#trace')).toHaveValue('0');
    await page.getByRole('button', { name: 'Exploded diagram', exact: true }).click();
    await expect(page.locator('#pieces image')).toHaveCount(6);
    await page.locator('#separation').press('Home');
    await expect(page.locator('#separation')).toHaveValue('0');
    await page.locator('#separation').press('End');
    await expect(page.locator('#separation')).toHaveValue('100');
    await page.getByRole('button', { name: 'The Depth Method', exact: true }).click();
    await expect(page.locator('#depth')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
test('three lessons play on demand, one at a time', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#videos');
  const clips = page.locator('#top-posts video');
  await expect(clips).toHaveCount(3);
  await clips.evaluateAll((list) => list.forEach((v) => (v.muted = true)));
  for (let i = 0; i < 3; i++) {
    await page.locator('#top-posts .cover-play').nth(i).click();
    await expect.poll(() => clips.nth(i).evaluate((v) => v.currentTime)).toBeGreaterThan(0.05);
    await expect.poll(() => clips.evaluateAll((list) => list.filter((v) => !v.paused).length)).toBe(1);
  }
});
test('mobile clip picker pauses the previous lesson and supports keyboard switching', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#exploded-diagram');
  await expect(page.locator('#separation')).toBeVisible();
  await page.locator('.jump a[href="#videos"]').click();
  await page.locator('#more-tutorials > summary').click();
  const picker = page.locator('#more-tutorials .reel-picker');
  await picker.getByRole('button', { name: 'Depth' }).press('Enter');
  const v = page.locator('#clip-depth video');
  await v.evaluate((el) => (el.muted = true));
  await page.locator('#clip-depth .cover-play').click();
  await expect(v).toHaveJSProperty('paused', false);
  await picker.getByRole('button', { name: 'Heatmap' }).click();
  await expect(v).toHaveJSProperty('paused', true);
  await expect(page.locator('#clip-tip video')).toBeVisible();
  await expect(page.locator('#more-tutorials video:visible')).toHaveCount(1);
});

test('most-viewed tutorials show each original post and its own TikTok metrics', async ({ page }) => {
  await page.goto('/#videos');
  await expect(page.locator('#videos time')).toHaveAttribute('datetime', '2026-12-12');
  const cards = page.locator('#top-posts portfolio-lesson');
  const posts = [
    ['7713034999129296142', '177.4K', '8,896', '1,308', '13.9K'],
    ['7709719316576505102', '162.6K', '14.5K', '2,855', '16.7K'],
    ['7715549336922262798', '111.9K', '10.1K', '1,759', '11.4K'],
  ];
  for (const [index, [id, ...counts]] of posts.entries()) {
    const card = cards.nth(index);
    await expect(card.locator('a[href*="tiktok.com"]')).toHaveAttribute(
      'href',
      'https://www.tiktok.com/@oddblockstudios/video/' + id,
    );
    await expect(card.locator('dt')).toHaveText(['Views', 'Saves', 'Shares', 'Likes']);
    await expect(card.locator('dd')).toHaveText(counts);
    await expect(card.locator('video')).toHaveJSProperty('paused', true);
  }
  await expect(page.locator('#more-tutorials dl')).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 780 });
  for (const choice of ['VFX', 'Players', 'Rage quit']) {
    await page.locator('#top-posts').getByRole('button', { name: choice, exact: true }).click();
    await expect(page.locator('#top-posts dd:visible')).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

test('the bay breeze follows the mouse and respects pause and reduced motion', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('#home');
  const wind = page.locator('canvas.wind');
  await expect(hero).toHaveCSS('cursor', /url/);
  await expect(page.locator('#theme')).toHaveCSS('cursor', 'pointer');
  await page.mouse.move(240, 220);
  await page.mouse.move(330, 240, { steps: 12 });
  const activePixels = () =>
    wind.evaluate((c) => {
      const rect = c.getBoundingClientRect();
      const x = ((330 - rect.left) * c.width) / rect.width;
      const y = ((240 - rect.top) * c.height) / rect.height;
      const pixels = c.getContext('2d').getImageData(x - 65, y - 65, 130, 130).data;
      return pixels.filter((v, i) => i % 4 === 3 && v > 65).length;
    });
  await expect.poll(activePixels).toBeGreaterThan(10);
  await page.locator('#motion').click();
  await expect.poll(activePixels).toBe(0);
  await expect(hero).toHaveCSS('cursor', 'auto');
  await page.locator('#motion').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(hero).toHaveCSS('cursor', 'auto');
  await expect.poll(activePixels).toBe(0);
});

test('both bay scenes and their water effects preserve the artwork aspect ratio', async ({ page }) => {
  await page.goto('/');
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
    [720, 800],
    [768, 1024],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const ratio = width <= 720 ? 1122 / 1402 : 1672 / 941;
    for (const layer of await page.locator('.landscape img, canvas.bay').all()) {
      const box = await layer.boundingBox();
      expect(box.width / box.height).toBeCloseTo(ratio, 3);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('the Ramp case study and browser answers distinguish the two outcomes', async ({ page }) => {
  await page.goto('/#ramp');
  await expect(page.locator('#ramp .project-copy')).toContainText(/success metrics.*production/i);
  await page.goto('/ask/');
  for (const question of [
    'What did he build at Ramp?',
    'Did the Glass telemetry ship?',
    'Did Self-Improving Skills ship?',
  ]) {
    await page.locator('#question').fill(question);
    await page.locator('#ask-btn').click();
    await expect(page.locator('#answer')).toContainText(/success metrics.*production/i);
    await expect(page.locator('#answer')).toContainText(/prototype/i);
  }
});

test('About, résumé and chat list only Computer Science at Trinity', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about')).toContainText('I study Computer Science at Trinity College');
  const education = 'B.S. in Computer Science, Trinity College, Hartford, CT · Expected May 2027';
  await expect(page.locator('.print-bio')).toContainText(education);
  await page.goto('/ask/');
  await page.locator('#question').fill('What is Ralston studying?');
  await page.locator('#ask-btn').click();
  await expect(page.locator('#answer .ask-text')).toHaveText(education);
});
