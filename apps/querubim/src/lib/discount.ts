/** Kit and coupon rules, shared by the cart and the kits page. Money is added up in cents. */
export const couponCode = 'QUERUBIM10';

/** Percentage off for a number of pieces in the cart. */
export const kitPercent = (pieces: number) => (pieces >= 5 ? 15 : pieces >= 3 ? 10 : 0);

/** The two discounts never add up: the bigger one wins, and the kit wins a tie. */
export function discount(subtotal: number, pieces: number, coupon: string) {
	const kit = kitPercent(pieces);
	const code = coupon === couponCode ? 10 : 0;
	const percent = Math.max(kit, code);
	const source = percent === 0 ? null : kit >= code ? 'kit' : 'cupom';
	return { percent, source, value: Math.round(subtotal * percent) / 100 } as const;
}
