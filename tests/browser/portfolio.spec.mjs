import { test, expect } from '@playwright/test';

for (const width of [320, 390, 768, 1440]) {
  test('portfolio at '+width, async ({page}) => {
    await page.setViewportSize({width,height:850});
    await page.goto('/');
    await expect(page.getByRole('heading',{level:1})).toHaveText(/Ralston Raphael/);
    await expect(page.locator('a[href*="roblox.com/games/"]')).toHaveCount(2);
    await expect(page.locator('a[href*="tiktok.com/@oddblockstudios"]').first()).toBeVisible();
    await page.locator('#theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    await page.locator('#depth').press('ArrowRight');
    await expect(page.locator('#depth')).toHaveValue('51');
    await page.locator('#experience details').first().locator('summary').click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const profile = await (await page.request.get('/profile.json')).json();
    expect(profile.pendingClaims).toBeUndefined();
  });
}
test('a regression must be revised before approval',async ({page})=>{
  await page.goto('/#ramp');
  const press = name => page.getByRole('button',{name,exact:true}).click();
  await press('Suggest an edit');
  await page.locator('input[value=blank]').check();
  await press('Replay 3 notes');
  await expect(page.locator('[data-score]')).toHaveText('2 of 3 cases pass');
  await press('Revise edit');
  await page.locator('input[value=explicit]').check();
  await press('Replay 3 notes');
  await press('Approve edit');
  await expect(page.locator('[data-outcome]')).toContainText('approved');
  await press('Start over');
  await expect(page.locator('skill-replay')).toContainText('Suggest an edit');
});
