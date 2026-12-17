/**
 * Funds a donation can be designated to, and how a link preselects one.
 *
 * The labels are JCN's funds in Admire (its "Funds" custom field), so keep
 * them in sync with Admire. Site links use a slug instead
 * (`/donate?fund=tikva-house`); the donate form preselects the matching
 * fund, and ignores anything not in this list.
 */

export const funds = [
	'General',
	'Tikva House',
	'Chanukah Toys',
	'Food & Shabbos Packages',
	'Cleaning Help',
	'Nursing Care',
	'Health & Therapies',
	'Babysitting',
	'Respite & Retreats',
	'Flowers',
	'Birthday & Anniversary Gifts',
	'JCC Membership',
	'Holiday Packages',
	'Yom Tov Clothing',
	'Summer Camp',
	'Dress Gmach',
	'Toys',
] as const;

type Fund = (typeof funds)[number];

/** "Food & Shabbos Packages" → "food-shabbos-packages" */
export const fundSlug = (fund: Fund) =>
	fund.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const fundSlugs = funds.map(fundSlug);
