import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockAuthenticateRequest, mockGetUser, mockUpdateUserMetadata, mockIsPublicRoute, mockLogger } = vi.hoisted(
	() => ({
		mockAuthenticateRequest: vi.fn(),
		mockGetUser: vi.fn(),
		mockUpdateUserMetadata: vi.fn(),
		mockIsPublicRoute: vi.fn(),
		mockLogger: {
			warn: vi.fn(),
			error: vi.fn()
		}
	})
);

vi.mock('#lib/server/clerk.ts', () => ({
	getClerkClient: vi.fn(() => ({
		authenticateRequest: mockAuthenticateRequest,
		users: {
			getUser: mockGetUser,
			updateUserMetadata: mockUpdateUserMetadata
		}
	}))
}));

vi.mock('#lib/routes/public.ts', () => ({
	isPublicRoute: mockIsPublicRoute
}));

vi.mock('#lib/server/logger.ts', () => ({
	logger: mockLogger
}));

vi.mock('cloudflare:workers', () => ({ env: { BASE_URL: 'https://luiz.dk' } }));

import { authHandle } from './auth-handle';

function createEvent(pathname: string) {
	return {
		url: new URL(`https://luiz.dk${pathname}`),
		request: new Request(`https://luiz.dk${pathname}`),
		locals: {} as App.Locals
	} as Parameters<typeof authHandle>[0]['event'];
}

function createRequestState(overrides: Record<string, unknown> = {}) {
	return {
		isSignedIn: false,
		status: 'signed_out',
		headers: new Headers(),
		toAuth: vi.fn(),
		...overrides
	};
}

describe('authHandle', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockIsPublicRoute.mockReturnValue(false);
	});

	it('appends clerk headers on public routes', async () => {
		const headers = new Headers({ 'x-clerk-auth-status': 'signed-out' });
		mockAuthenticateRequest.mockResolvedValue(createRequestState({ headers }));
		mockIsPublicRoute.mockReturnValue(true);

		const response = await authHandle({
			event: createEvent('/'),
			resolve: vi.fn(async () => new Response('ok'))
		});

		expect(response.headers.get('x-clerk-auth-status')).toBe('signed-out');
		expect(response.status).toBe(200);
	});

	it('hydrates locals.auth for signed-in users', async () => {
		mockAuthenticateRequest.mockResolvedValue(
			createRequestState({
				isSignedIn: true,
				toAuth: vi.fn(() => ({
					userId: 'user_123',
					sessionId: 'sess_123'
				}))
			})
		);
		mockGetUser.mockResolvedValue({
			id: 'user_123',
			publicMetadata: { role: 'admin' }
		});

		const event = createEvent('/dashboard');
		await authHandle({
			event,
			resolve: vi.fn(async () => new Response('ok'))
		});

		expect(event.locals.auth).toMatchObject({
			userId: 'user_123',
			sessionId: 'sess_123',
			role: 'admin'
		});
		expect(mockGetUser).toHaveBeenCalledWith('user_123');
	});

	it('does not ask Clerk for the user on public pages', async () => {
		mockIsPublicRoute.mockReturnValue(true);
		mockAuthenticateRequest.mockResolvedValue(
			createRequestState({
				isSignedIn: true,
				status: 'signed_in',
				toAuth: vi.fn(() => ({ userId: 'u1', sessionId: 's1' }))
			})
		);
		const event = createEvent('/about');

		await authHandle({ event, resolve: vi.fn(async () => new Response('ok')) });

		expect(event.locals.auth.userId).toBe('u1');
		expect(mockGetUser).not.toHaveBeenCalled();
	});

	it('redirects anonymous admin requests to login', async () => {
		mockAuthenticateRequest.mockResolvedValue(createRequestState());

		await expect(
			authHandle({
				event: createEvent('/admin/users'),
				resolve: vi.fn(async () => new Response('ok'))
			})
		).rejects.toMatchObject({
			status: 307,
			location: '/login?redirect_url=%2Fadmin%2Fusers'
		});
		expect(mockLogger.warn).toHaveBeenCalledWith('auth.admin.redirect_login', { path: '/admin/users' });
	});

	it('keeps the filter and the page number when an admin has to sign in first', async () => {
		mockAuthenticateRequest.mockResolvedValue(createRequestState());

		await expect(
			authHandle({
				event: createEvent('/admin/urls?q=abc&page=2'),
				resolve: vi.fn(async () => new Response('ok'))
			})
		).rejects.toMatchObject({
			status: 307,
			location: '/login?redirect_url=%2Fadmin%2Furls%3Fq%3Dabc%26page%3D2'
		});
	});

	it('redirects non-admin users away from admin routes', async () => {
		mockAuthenticateRequest.mockResolvedValue(
			createRequestState({
				isSignedIn: true,
				toAuth: vi.fn(() => ({
					userId: 'user_123',
					sessionId: 'sess_123'
				}))
			})
		);
		mockGetUser.mockResolvedValue({
			id: 'user_123',
			publicMetadata: { role: 'user' }
		});

		await expect(
			authHandle({
				event: createEvent('/admin'),
				resolve: vi.fn(async () => new Response('ok'))
			})
		).rejects.toMatchObject({
			status: 307,
			location: '/403?url=%2Fadmin'
		});
		expect(mockLogger.warn).toHaveBeenCalledWith('auth.admin.forbidden', {
			userId: 'user_123',
			path: '/admin'
		});
	});

	it('returns handshake response when clerk requires one', async () => {
		const headers = new Headers({ location: 'https://clerk.test/handshake' });
		mockAuthenticateRequest.mockResolvedValue(
			createRequestState({
				status: 'handshake',
				headers
			})
		);

		const response = await authHandle({
			event: createEvent('/dashboard'),
			resolve: vi.fn(async () => new Response('ok'))
		});

		expect(response.status).toBe(307);
		expect(response.headers.get('location')).toBe('https://clerk.test/handshake');
	});

	it('shows a public page at once, even when Clerk wants to renew the session first', async () => {
		mockIsPublicRoute.mockReturnValue(true);
		mockAuthenticateRequest.mockResolvedValue(
			createRequestState({
				status: 'handshake',
				headers: new Headers({ location: 'https://clerk.test/handshake' })
			})
		);

		const response = await authHandle({
			event: createEvent('/about'),
			resolve: vi.fn(async () => new Response('ok'))
		});

		expect(response.status).toBe(200);
		expect(await response.text()).toBe('ok');
	});

	it('skips Clerk entirely for short-link redirects', async () => {
		const resolve = vi.fn(async () => new Response('ok'));
		await authHandle({ event: createEvent('/s/abc'), resolve });

		expect(mockAuthenticateRequest).not.toHaveBeenCalled();
		expect(resolve).toHaveBeenCalled();
	});

	it('falls back to a user role when Clerk getUser fails', async () => {
		mockAuthenticateRequest.mockResolvedValue(
			createRequestState({ isSignedIn: true, toAuth: vi.fn(() => ({ userId: 'u1', sessionId: 's1' })) })
		);
		mockGetUser.mockRejectedValue(new Error('clerk down'));
		const event = createEvent('/dashboard');

		const response = await authHandle({ event, resolve: vi.fn(async () => new Response('ok')) });

		expect(response.status).toBe(200);
		expect(event.locals.auth).toMatchObject({ userId: 'u1', role: 'user', user: null });
	});

	describe('role resolution', () => {
		function signedIn() {
			mockAuthenticateRequest.mockResolvedValue(
				createRequestState({ isSignedIn: true, toAuth: vi.fn(() => ({ userId: 'u1', sessionId: 's1' })) })
			);
		}

		it('uses the default role for a roleless user without writing to Clerk', async () => {
			signedIn();
			mockGetUser.mockResolvedValue({ id: 'u1', publicMetadata: {} });
			const event = createEvent('/dashboard');

			const response = await authHandle({ event, resolve: vi.fn(async () => new Response('ok')) });

			expect(response.status).toBe(200);
			expect(event.locals.auth.role).toBe('user');
			expect(mockUpdateUserMetadata).not.toHaveBeenCalled();
		});

		it('does not touch users that already have a role', async () => {
			signedIn();
			mockGetUser.mockResolvedValue({ id: 'u1', publicMetadata: { role: 'admin' } });

			await authHandle({ event: createEvent('/dashboard'), resolve: vi.fn(async () => new Response('ok')) });

			expect(mockUpdateUserMetadata).not.toHaveBeenCalled();
		});

		it('skips the update when getUser fails', async () => {
			signedIn();
			mockGetUser.mockRejectedValue(new Error('clerk down'));

			await authHandle({ event: createEvent('/dashboard'), resolve: vi.fn(async () => new Response('ok')) });

			expect(mockUpdateUserMetadata).not.toHaveBeenCalled();
		});
	});
});
