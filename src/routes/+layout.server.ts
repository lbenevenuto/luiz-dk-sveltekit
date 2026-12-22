import { env } from 'cloudflare:workers';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ cookies }) => {
	const clerkPublishableKey: string = env.CLERK_PUBLISHABLE_KEY || '';
	const clerkFrontendApi: string = env.CLERK_FRONTEND_API || '';

	return {
		clerkPublishableKey,
		clerkFrontendApi,
		// Clerk sets this cookie, sometimes with a suffix, to 0 when signed out. Only a hint: it can outlive the session.
		mayBeSignedIn: cookies.getAll().some(({ name, value }) => name.startsWith('__client_uat') && value !== '0')
	};
};
