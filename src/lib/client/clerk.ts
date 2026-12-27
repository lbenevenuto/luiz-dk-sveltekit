export type ClerkInstance = NonNullable<Window['Clerk']>;

const DEFAULT_TIMEOUT_MS = 10_000;
let clerkReadyPromise: Promise<ClerkInstance> | null = null;

function getClerkInstance() {
	return window.Clerk ?? null;
}

function getClerkClient() {
	const clerk = getClerkInstance();
	return clerk?.client ? clerk : null;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
	return new Promise((resolve, reject) => {
		const timeoutId = setTimeout(() => {
			reject(new Error(message));
		}, timeoutMs);

		void promise.then(
			(value) => {
				clearTimeout(timeoutId);
				resolve(value);
			},
			(error) => {
				clearTimeout(timeoutId);
				reject(error);
			}
		);
	});
}

/** Poll `get` every 50ms until it yields a Clerk instance, rejecting with `message` after `timeoutMs`. */
function pollForClerk(get: () => ClerkInstance | null, timeoutMs: number, message: string): Promise<ClerkInstance> {
	return new Promise((resolve, reject) => {
		const intervalId = setInterval(() => {
			const clerk = get();
			if (clerk) {
				clearInterval(intervalId);
				clearTimeout(timeoutId);
				resolve(clerk);
			}
		}, 50);

		const timeoutId = setTimeout(() => {
			clearInterval(intervalId);
			reject(new Error(message));
		}, timeoutMs);
	});
}

export function initializeClerk(
	options: Parameters<ClerkInstance['load']>[0] & { publishableKey: string },
	timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<ClerkInstance> {
	const existing = getClerkClient();
	if (existing) return Promise.resolve(existing);

	if (clerkReadyPromise) {
		return clerkReadyPromise;
	}

	clerkReadyPromise = (async () => {
		const clerk =
			getClerkInstance() ?? (await pollForClerk(getClerkInstance, timeoutMs, 'Clerk script failed to load'));
		if (!clerk.client) {
			// The layout defers both scripts in order, so the components are missing here only when their script failed.
			const ui = { ClerkUI: window.__internal_ClerkUICtor };
			await withTimeout(clerk.load({ ...options, ui }), timeoutMs, 'Clerk initialization timed out');
		}
		return clerk;
	})().catch((error) => {
		clerkReadyPromise = null;
		throw error;
	});

	return clerkReadyPromise;
}

export function waitForClerk(timeoutMs = DEFAULT_TIMEOUT_MS): Promise<ClerkInstance> {
	const existing = getClerkClient();
	if (existing) return Promise.resolve(existing);

	return clerkReadyPromise ?? pollForClerk(getClerkClient, timeoutMs, 'Clerk failed to initialize');
}

/** Activate a new session. When that fails, load `destination` as a full page and return false. */
export async function activateSession(clerk: ClerkInstance, session: string, destination: string): Promise<boolean> {
	try {
		await clerk.setActive({ session });
		return true;
	} catch (err) {
		// The session already exists at Clerk, so an error message would be wrong. A page load picks the session up.
		console.error('Session activation failed:', err);
		window.location.assign(destination);
		return false;
	}
}
