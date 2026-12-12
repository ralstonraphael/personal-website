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
  await press('Fix the deadline');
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
  await expect(page.locator('skill-replay')).toContainText('Fix the deadline');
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
    ['How does outlining help?', 'silhouette'],
    ['What is an exploded diagram?', 'parts'],
    ['Does he use Luau at Oddblock?', 'Luau'],
  ]) {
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
  for (const name of ['Fix the deadline', 'Test on 3 notes', 'Approve rule', 'Start over']) {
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
  const video = page.locator('#videos video').first();
  await expect(page.locator('#motion')).toBeHidden();
  await expect(video).toHaveJSProperty('paused', true);
  await video.evaluate((v) => (v.muted = true));
  await page.locator('#videos summary').first().click();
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
  const clips = page.locator('#videos video');
  await expect(clips).toHaveCount(3);
  await clips.evaluateAll((list) => list.forEach((v) => (v.muted = true)));
  for (let i = 0; i < 3; i++) {
    await page.locator('#videos .cover-play').nth(i).click();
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
  const picker = page.locator('.reel-picker');
  await picker.getByRole('button', { name: 'Depth' }).press('Enter');
  const v = page.locator('#clip-depth video');
  await v.evaluate((el) => (el.muted = true));
  await page.locator('#clip-depth .cover-play').click();
  await expect(v).toHaveJSProperty('paused', false);
  await picker.getByRole('button', { name: 'Heatmap' }).click();
  await expect(v).toHaveJSProperty('paused', true);
  await expect(page.locator('#clip-tip video')).toBeVisible();
  await expect(page.locator('#videos video:visible')).toHaveCount(1);
});
