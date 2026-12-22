import { env } from 'cloudflare:workers';

export const load = async () => {
	const clerkPublishableKey: string = env.CLERK_PUBLISHABLE_KEY || '';
	const clerkFrontendApi: string = env.CLERK_FRONTEND_API || '';

	return {
		clerkPublishableKey,
		clerkFrontendApi
	};
};
