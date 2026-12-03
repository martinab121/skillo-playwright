// Data-driven cases for registration validation (business rule "Registration").
// Each case breaks exactly ONE rule, so the expected message is exactly one sentence.
import type { RegisterInput } from '../api/types';

export interface InvalidRegistrationCase {
	rule: string;
	input: Partial<RegisterInput>;
	error: string;
}

export const invalidRegistrations: InvalidRegistrationCase[] = [
	{ rule: 'name shorter than 2 characters', input: { name: 'A' }, error: 'Name must be at least 2 characters' },
	{ rule: 'email without a domain', input: { email: 'maria@' }, error: 'Email is not valid' },
	{
		rule: 'password without a number',
		input: { password: 'NoDigitsHere' },
		error: 'Password must be at least 8 characters and contain a number',
	},
	{
		rule: 'password shorter than 8 characters',
		input: { password: 'Ab1' },
		error: 'Password must be at least 8 characters and contain a number',
	},
];
