// Data-driven cases for the free-shipping boundary (business rule "Pricing"):
// shipping is €4.99 and becomes FREE when subtotal - discount is €50.00 or more.
// Expected values are worked out by hand from that rule, so a wrong calculation in the
// app cannot hide behind the same wrong calculation in the test.

export interface ShippingCase {
	name: string;
	bookPrice: number;
	shipping: string;
	total: string;
	hint: string;
}

export const shippingBoundaries: ShippingCase[] = [
	{
		name: 'one cent below the threshold pays shipping',
		bookPrice: 49.99,
		shipping: '€4.99',
		total: '€54.98', // 49.99 + 4.99
		hint: 'Add €0.01 more to get free shipping.',
	},
	{
		name: 'exactly the threshold ships for free',
		bookPrice: 50,
		shipping: 'FREE',
		total: '€50.00',
		hint: 'You get free shipping!',
	},
	{
		name: 'one cent above the threshold ships for free',
		bookPrice: 50.01,
		shipping: 'FREE',
		total: '€50.01',
		hint: 'You get free shipping!',
	},
];
