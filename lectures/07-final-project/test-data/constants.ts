// Business rules from the BookNest specification (TASK.md, section 2). Tests take their
// expected values from here instead of repeating magic numbers.

export const GENRES = ['Fiction', 'Fantasy', 'Science', 'History', 'Technology', 'Kids'] as const;
export type Genre = (typeof GENRES)[number];

export const SHIPPING_FEE = 4.99;
export const FREE_SHIPPING_FROM = 50;
export const MAX_QUANTITY_PER_BOOK = 10;

export const PROMO_CODES = { WELCOME10: 10, BOOKWORM20: 20 } as const;

// Where the frontend keeps the session (see app/public/app.js).
export const SESSION_STORAGE_KEYS = { token: 'booknest.token', user: 'booknest.user' } as const;
