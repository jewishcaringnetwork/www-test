// Tone picks the tile color: primary is blue, secondary is gold.
export type Tone = 'primary' | 'secondary';

export interface ServiceCard {
	label: string;
	icon: string;
	tone: Tone;
}

// Labels mirror src/pages/services.astro, in its group order, plus Tikva House.
export const SERVICE_CARDS: readonly ServiceCard[] = [
	{ label: 'Nursing Care', icon: 'heartbeat', tone: 'primary' },
	{ label: 'Hospital Visitation', icon: 'heartbeat', tone: 'primary' },
	{
		label: 'Individual & Group Counseling',
		icon: 'heartbeat',
		tone: 'primary',
	},
	{ label: 'Bereavement Counseling', icon: 'heartbeat', tone: 'primary' },
	{
		label: 'Groceries & Prepared Meals',
		icon: 'cooking-pot',
		tone: 'secondary',
	},
	{ label: 'Complete Shabbat Meals', icon: 'cooking-pot', tone: 'secondary' },
	{
		label: 'Shabbat & Jewish Holiday Packages',
		icon: 'cooking-pot',
		tone: 'secondary',
	},
	{
		label: 'Cleaning & Laundry Assistance',
		icon: 'cooking-pot',
		tone: 'secondary',
	},
	{ label: 'Babysitting', icon: 'cooking-pot', tone: 'secondary' },
	{ label: 'Big Brother/Big Sister Program', icon: 'student', tone: 'primary' },
	{ label: 'Tutoring & Education Support', icon: 'student', tone: 'primary' },
	{ label: 'Summer Camp Assistance', icon: 'student', tone: 'primary' },
	{ label: 'Birthday Gifts & Parties', icon: 'student', tone: 'primary' },
	{
		label: 'Women’s Rejuvenating Retreats',
		icon: 'sun-horizon',
		tone: 'secondary',
	},
	{ label: 'Passover Retreat Program', icon: 'sun-horizon', tone: 'secondary' },
	{ label: 'Journey to Jerusalem', icon: 'sun-horizon', tone: 'secondary' },
	{ label: 'Family Respite Retreats', icon: 'sun-horizon', tone: 'secondary' },
	{ label: 'Parents’ Night Out', icon: 'sun-horizon', tone: 'secondary' },
	{ label: 'Sunday Funday Program', icon: 'ticket', tone: 'secondary' },
	{ label: 'Tickets to Shows & Games', icon: 'ticket', tone: 'secondary' },
	{ label: 'Dinner-Lecture Series', icon: 'ticket', tone: 'secondary' },
	{ label: 'Tikva House', icon: 'house-line', tone: 'primary' },
];

// The fixed cards shown when motion is off: one blue, one gold, one blue.
export const STILL_CARDS: readonly number[] = [0, 5, 21];
