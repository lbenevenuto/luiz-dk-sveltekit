import { createClerkClient } from '@clerk/backend';
import { env } from 'cloudflare:workers';
import { logger } from '#lib/server/logger.ts';
import { getErrorMessage } from '#lib/utils/validation.ts';

export function getClerkClient() {
	return createClerkClient({
		secretKey: env.CLERK_SECRET_KEY,
		publishableKey: env.CLERK_PUBLISHABLE_KEY
	});
}

export interface Owner {
	name: string;
	// Only set when `name` is the person's name, to tell same-named accounts apart.
	email?: string;
}

/** Map Clerk user ids to readable owners in one call. Fails open: unknown ids fall back to the raw id in the UI. */
export async function getOwners(ids: string[]): Promise<Record<string, Owner>> {
	if (ids.length === 0) return {};
	try {
		const { data } = await getClerkClient().users.getUserList({ userId: ids, limit: ids.length });
		return Object.fromEntries(
			data.map((user) => {
				const email = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress;
				const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
				const owner: Owner = fullName ? { name: fullName, email } : { name: email ?? user.id };
				return [user.id, owner];
			})
		);
	} catch (error) {
		logger.error('clerk.owner_lookup_failed', { error: getErrorMessage(error) });
		return {};
	}
}
