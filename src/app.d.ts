// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

import type { User } from '@clerk/backend';
import type { ClerkUIConstructor, HeadlessBrowserClerk, LoadedClerk } from '@clerk/shared/types';
import type { DrizzleClient } from '#lib/server/db/client.ts';

export interface GlobalCounterDurableObject extends Rpc.DurableObjectBranded {
	nextValue(): Promise<number>;
}

export type UserRole = 'admin' | 'user';

declare global {
	var SENTRY_RELEASE: { id: string } | undefined;

	namespace App {
		interface Locals {
			requestId: string;
			db: DrizzleClient;
			auth: {
				userId: string | null;
				sessionId: string | null;
				user: User | null;
				role: UserRole | null;
			};
		}
	}

	namespace Cloudflare {
		// Extends the generated types with what `cloudflare.config.ts` does not describe.
		interface Env {
			GLOBAL_COUNTER_DO: DurableObjectNamespace<GlobalCounterDurableObject>;
		}
	}

	// Clerk client-side types
	interface Window {
		Clerk?: Pick<
			HeadlessBrowserClerk & LoadedClerk,
			| 'load'
			| 'client'
			| 'user'
			| 'session'
			| 'addListener'
			| 'signOut'
			| 'setActive'
			| 'openSignIn'
			| 'openSignUp'
			| 'mountUserProfile'
			| 'unmountUserProfile'
			| 'handleRedirectCallback'
		>;
		__internal_ClerkUICtor?: ClerkUIConstructor;
	}
}

export {};
