import { expect, test } from '@playwright/test';

const routes = [
	'/',
	'/about',
	'/about/history',
	'/about/leadership',
	'/contact',
	'/donate',
	'/family-stories',
	'/family-stories/share',
	'/get-involved',
	'/get-involved/volunteer',
	'/services',
	'/tikva-house',
];

for (const route of routes) {
	test(`matches ${route}`, async ({ page }) => {
		const response = await page.goto(route);
		expect(response?.ok(), `Could not load ${route}`).toBeTruthy();

		await expect(page).toHaveScreenshot({
			fullPage: true,
			animations: 'disabled',
			mask: [
				// skip embeds (e.g. the donate form), since we don't control the content or load time
				page.locator('iframe'),
			],
		});
	});
}
