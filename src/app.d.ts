// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

import type { User } from '@clerk/backend';
import type { DrizzleClient } from '#lib/server/db/client.ts';

export interface GlobalCounterDurableObject extends Rpc.DurableObjectBranded {
	nextValue(): Promise<number>;
	reset(): Promise<void>;
	resetToValue(value: number): Promise<void>;
}

export type UserRole = 'admin' | 'user';

declare global {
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
		// Extends the generated types with what `wrangler.jsonc` does not describe.
		interface Env {
			GLOBAL_COUNTER_DO: DurableObjectNamespace<GlobalCounterDurableObject>;
			SALT: string;
			CLOUDFLARE_API_TOKEN_ANALYTICS: string;
			CLERK_SECRET_KEY: string;
			CLERK_WEBHOOK_SECRET: string;
			TRUST_X_FORWARDED_FOR?: string;
		}
	}

	type ClerkAppearance = {
		baseTheme?: unknown;
		variables?: Record<string, string>;
		elements?: Record<string, string>;
	};

	type ClerkUIConstructor = new (...args: never[]) => object;

	type ClerkOAuthStrategy = 'oauth_google' | 'oauth_github';

	type ClerkSignInSecondFactorStrategy = 'email_code' | 'phone_code' | 'totp';

	type ClerkResetPasswordStrategy = 'reset_password_email_code';

	type ClerkSignInStatus = 'complete' | 'needs_second_factor' | 'needs_client_trust' | string;

	type ClerkEmailSecondFactor = {
		strategy: 'email_code';
		emailAddressId: string;
	};

	type ClerkPhoneSecondFactor = {
		strategy: 'phone_code';
		phoneNumberId: string;
	};

	type ClerkTotpSecondFactor = {
		strategy: 'totp';
	};

	type ClerkSupportedSecondFactor = ClerkEmailSecondFactor | ClerkPhoneSecondFactor | ClerkTotpSecondFactor;

	type ClerkResetPasswordFactor = {
		strategy: ClerkResetPasswordStrategy;
		emailAddressId: string;
	};

	interface ClerkSession {
		id: string;
		getToken(): Promise<string | null>;
	}

	interface ClerkExternalVerification {
		externalVerificationRedirectURL?: URL | string | null;
		error?: { code: string; message: string } | null;
	}

	interface ClerkSignInAttempt {
		status: ClerkSignInStatus;
		createdSessionId?: string;
		supportedSecondFactors?: ClerkSupportedSecondFactor[];
		supportedFirstFactors?: ClerkResetPasswordFactor[];
		firstFactorVerification?: ClerkExternalVerification;
		attemptFirstFactor(
			params:
				| {
						strategy: 'password';
						password: string;
				  }
				| {
						strategy: ClerkResetPasswordStrategy;
						code: string;
						password: string;
				  }
		): Promise<ClerkSignInAttempt>;
		prepareFirstFactor(params: { strategy: ClerkResetPasswordStrategy; emailAddressId: string }): Promise<void>;
		prepareSecondFactor(
			params:
				| {
						strategy: 'email_code';
						emailAddressId: string;
				  }
				| {
						strategy: 'phone_code';
						phoneNumberId: string;
				  }
		): Promise<void>;
		attemptSecondFactor(params: {
			strategy: ClerkSignInSecondFactorStrategy;
			code: string;
		}): Promise<ClerkSignInAttempt>;
	}

	interface ClerkSignUpAttempt {
		status?: string;
		createdSessionId?: string;
		verifications?: {
			externalAccount?: ClerkExternalVerification;
		};
		prepareEmailAddressVerification(params: { strategy: 'email_code' }): Promise<void>;
		attemptEmailAddressVerification(params: { code: string }): Promise<ClerkSignUpAttempt & { status: string }>;
	}

	interface ClerkStateSnapshot {
		user: User | null;
		session: ClerkSession | null;
	}

	interface Clerk {
		load(options: {
			publishableKey: string;
			appearance?: ClerkAppearance;
			ui?: { ClerkUI: ClerkUIConstructor | undefined };
		}): Promise<void>;
		user: User | null;
		session: ClerkSession | null;
		client: {
			signedInSessions: ClerkSession[];
			signIn: Pick<ClerkSignInAttempt, 'firstFactorVerification'> & {
				create(
					params:
						| {
								identifier: string;
						  }
						| {
								strategy: ClerkOAuthStrategy;
								redirect_url: string;
						  }
				): Promise<ClerkSignInAttempt>;
			};
			signUp: Pick<ClerkSignUpAttempt, 'verifications'> & {
				create(
					params:
						| {
								emailAddress: string;
								password: string;
						  }
						| {
								strategy: ClerkOAuthStrategy;
								redirect_url: string;
						  }
				): Promise<ClerkSignUpAttempt>;
			};
		};
		signOut(): Promise<void>;
		addListener(callback: (resources: ClerkStateSnapshot) => void): () => void;
		openSignIn(options?: { initialScreen?: string }): void;
		openSignUp(): void;
		setActive(options: { session: string }): Promise<void>;
		mountUserProfile(
			node: HTMLElement,
			props?: {
				appearance?: ClerkAppearance;
			}
		): void;
		unmountUserProfile(node: HTMLElement): void;
		handleRedirectCallback(
			params?: Record<string, string>,
			callback?: (url: string) => void | Promise<void>
		): Promise<void>;
	}

	// Clerk client-side types
	interface Window {
		Clerk?: Clerk;
		__internal_ClerkUICtor?: ClerkUIConstructor;
	}
}

export {};
