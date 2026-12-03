// The demo accounts that exist on every fresh BookNest server. They can be overridden
// through environment variables when the suite runs against another server.
import type { Credentials } from '../api/types';

export const demoUsers = {
	admin: {
		email: process.env.BOOKNEST_ADMIN_EMAIL ?? 'admin@booknest.test',
		password: process.env.BOOKNEST_ADMIN_PASSWORD ?? 'Admin123!',
	},
	customer: {
		email: process.env.BOOKNEST_CUSTOMER_EMAIL ?? 'customer@booknest.test',
		password: process.env.BOOKNEST_CUSTOMER_PASSWORD ?? 'Customer123!',
	},
} satisfies Record<string, Credentials>;
