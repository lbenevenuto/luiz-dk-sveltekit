import { PUBLIC_SENTRY_DSN } from '$app/env/public';
import * as Sentry from '@sentry/sveltekit';
import type { HandleClientError } from '@sveltejs/kit/hooks';

Sentry.init({
	dsn: PUBLIC_SENTRY_DSN
});

const myErrorHandler: HandleClientError = ({ kind, error }) => {
	// Same rule as the server hook: skip expected errors such as missing pages.
	if (kind !== 'unknown' && error.status < 500) return;

	console.error('Client error', {
		name: error instanceof Error ? error.name : 'UnknownError',
		message: error instanceof Error ? error.message : kind === 'unknown' ? String(error) : error.message
	});
};

export const handleError = Sentry.handleErrorWithSentry(myErrorHandler);
