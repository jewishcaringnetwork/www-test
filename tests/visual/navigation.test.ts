import { expect, test } from '@playwright/test';

const menus = [
	{
		slug: 'about-us',
		label: 'About Us',
		links: ['About JCN', 'Leadership', 'History', 'Family Stories'],
	},
	{
		slug: 'get-involved',
		label: 'Get Involved',
		links: ['All ways to help', 'Volunteer', 'Donate'],
	},
];

for (const menu of menus) {
	test(
		`desktop ${menu.label} dropdown opens and closes`,
		async ({ page }, testInfo) => {
			test.skip(testInfo.project.name !== 'desktop');

			await page.goto('/');

			const trigger = page
				.locator('[data-disclosure="desktop"]')
				.filter({ hasText: menu.label });

			await expect(trigger).toHaveCount(1);

			const panelId = await trigger.getAttribute('aria-controls');
			if (!panelId) throw new Error(`Missing aria-controls for ${menu.label}`);

			const panel = page.locator(`#${panelId}`);

			await trigger.click();
			await expect(trigger).toHaveAttribute('aria-expanded', 'true');

			for (const label of menu.links) {
				await expect(
					panel.getByRole('link').filter({ hasText: label }),
				).toBeVisible();
			}

			await expect(panel).toHaveScreenshot(`desktop-${menu.slug}-open.png`);

			await page.keyboard.press('Escape');
			await expect(trigger).toHaveAttribute('aria-expanded', 'false');
			await expect(panel).toBeHidden();
			await expect(trigger).toBeFocused();
		},
	);

	test(
		`mobile ${menu.label} submenu opens and closes`,
		async ({ page }, testInfo) => {
			test.skip(testInfo.project.name !== 'mobile');

			await page.goto('/');
			await page.locator('[data-menu-toggle]').click();

			const mobileMenu = page.locator('#mobile-menu');
			await expect(mobileMenu).toBeVisible();

			const trigger = mobileMenu
				.locator('[data-disclosure="mobile"]')
				.filter({ hasText: menu.label });

			await expect(trigger).toHaveCount(1);

			const panelId = await trigger.getAttribute('aria-controls');
			if (!panelId) throw new Error(`Missing aria-controls for ${menu.label}`);

			const panel = page.locator(`#${panelId}`);

			await trigger.click();
			await expect(trigger).toHaveAttribute('aria-expanded', 'true');

			for (const label of menu.links) {
				await expect(
					panel.getByRole('link').filter({ hasText: label }),
				).toBeVisible();
			}

			await expect(mobileMenu).toHaveScreenshot(`mobile-${menu.slug}-open.png`);

			await trigger.click();
			await expect(trigger).toHaveAttribute('aria-expanded', 'false');
			await expect(panel).toBeHidden();
		},
	);
}

test(
	'desktop nav link and dropdown trigger hover styles',
	async ({ page }, testInfo) => {
		test.skip(testInfo.project.name !== 'desktop');

		await page.goto('/');

		const navLink = page.locator('.nav-btn').filter({ hasText: 'Services' });
		await navLink.hover();
		await expect(navLink).toHaveScreenshot('desktop-nav-link-hover.png');

		const trigger = page
			.locator('[data-disclosure="desktop"]')
			.filter({ hasText: 'About Us' });
		await trigger.hover();
		await expect(trigger).toHaveScreenshot('desktop-nav-trigger-hover.png');
	},
);

test(
	'desktop dropdown item and overview hover styles',
	async ({ page }, testInfo) => {
		test.skip(testInfo.project.name !== 'desktop');

		await page.goto('/');

		const trigger = page
			.locator('[data-disclosure="desktop"]')
			.filter({ hasText: 'About Us' });
		await trigger.click();

		const item = page.locator('.dropdown .dd-link').filter({
			hasText: 'Leadership',
		});
		await item.hover();
		await expect(item).toHaveScreenshot('desktop-dropdown-item-hover.png');

		const overview = page.locator('.dropdown .dd-overview').filter({
			hasText: 'About JCN',
		});
		await overview.hover();
		await expect(overview).toHaveScreenshot('desktop-overview-hover.png');
	},
);
