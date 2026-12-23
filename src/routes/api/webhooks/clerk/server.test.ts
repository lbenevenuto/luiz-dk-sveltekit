import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from './+server';

const { env } = vi.hoisted(() => ({ env: {} as Record<string, unknown> }));
vi.mock('cloudflare:workers', () => ({ env }));

vi.mock('#lib/server/logger.ts', () => ({
	logger: {
		info: vi.fn(),
		warn: vi.fn(),
		error: vi.fn()
	}
}));

vi.mock('svix', () => ({
	Webhook: vi.fn()
}));

vi.mock('#lib/server/clerk.ts', () => ({
	getClerkClient: vi.fn()
}));

import { logger } from '#lib/server/logger.ts';
import { Webhook } from 'svix';
import { getClerkClient } from '#lib/server/clerk.ts';

function makeRequest(body: string, headers?: Record<string, string>): Request {
	return new Request('http://localhost/api/webhooks/clerk', {
		method: 'POST',
		headers: {
			'svix-id': 'msg_123',
			'svix-timestamp': '1234567890',
			'svix-signature': 'v1_sig',
			'content-type': 'application/json',
			...headers
		},
		body
	});
}

function mockClerkClient(updateUserMetadata: ReturnType<typeof vi.fn>) {
	vi.mocked(getClerkClient).mockReturnValue({
		users: { updateUserMetadata }
	} as unknown as ReturnType<typeof getClerkClient>);
}

function mockValidSignature() {
	vi.mocked(Webhook).mockImplementation(
		// Must use function (not arrow) so it can be called with `new`
		function () {
			return { verify: vi.fn() } as unknown as InstanceType<typeof Webhook>;
		} as unknown as typeof Webhook
	);
}

describe('POST /api/webhooks/clerk', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		env.CLERK_WEBHOOK_SECRET = 'whsec_test';
	});

	it('returns 500 if webhook secret is not configured', async () => {
		delete env.CLERK_WEBHOOK_SECRET;
		const response = await POST({
			request: makeRequest('{}')
		});

		expect(response.status).toBe(500);
		const json = (await response.json()) as { error: string };
		expect(json.error).toBe('Webhook secret not configured');
		expect(logger.error).toHaveBeenCalledWith('webhook.clerk.missing_secret', {});
	});

	it('returns 400 if svix headers are missing', async () => {
		const request = new Request('http://localhost/api/webhooks/clerk', {
			method: 'POST',
			body: '{}'
		});

		const response = await POST({ request });

		expect(response.status).toBe(400);
		const json = (await response.json()) as { error: string };
		expect(json.error).toBe('Missing Svix headers');
	});

	it('returns 400 if signature verification fails', async () => {
		vi.mocked(Webhook).mockImplementation(function () {
			return {
				verify: vi.fn().mockImplementation(() => {
					throw new Error('Invalid signature');
				})
			} as unknown as InstanceType<typeof Webhook>;
		} as unknown as typeof Webhook);

		const response = await POST({
			request: makeRequest('{}')
		});

		expect(response.status).toBe(400);
		const json = (await response.json()) as { error: string };
		expect(json.error).toBe('Invalid signature');
		expect(logger.error).toHaveBeenCalledWith(
			'webhook.clerk.invalid_signature',
			expect.objectContaining({ error: 'Invalid signature' })
		);
	});

	it('returns 400 if event structure is invalid', async () => {
		mockValidSignature();

		const response = await POST({
			request: makeRequest(JSON.stringify({ invalid: 'structure' }))
		});

		expect(response.status).toBe(400);
		const json = (await response.json()) as { error: string };
		expect(json.error).toBe('Invalid event structure');
	});

	it('sets default role on user.created event', async () => {
		const mockUpdateMetadata = vi.fn().mockResolvedValue({});
		mockClerkClient(mockUpdateMetadata);
		mockValidSignature();
		const body = JSON.stringify({
			type: 'user.created',
			data: { id: 'user_new', public_metadata: {} }
		});

		const response = await POST({
			request: makeRequest(body)
		});

		expect(response.status).toBe(200);
		const json = (await response.json()) as { success: boolean; type: string };
		expect(json.success).toBe(true);
		expect(json.type).toBe('user.created');

		expect(mockUpdateMetadata).toHaveBeenCalledWith('user_new', {
			publicMetadata: { role: 'user' }
		});
		expect(logger.info).toHaveBeenCalledWith('webhook.clerk.role_set', { userId: 'user_new', role: 'user' });
	});

	it('accepts an event that was signed the way Clerk signs it', async () => {
		const { Webhook: RealWebhook } = await vi.importActual<typeof import('svix')>('svix');
		vi.mocked(Webhook).mockImplementation(function (secret: string) {
			return new RealWebhook(secret);
		} as unknown as typeof Webhook);
		const secret = `whsec_${btoa('a-made-up-secret-for-this-test')}`;
		env.CLERK_WEBHOOK_SECRET = secret;
		const mockUpdateMetadata = vi.fn().mockResolvedValue({});
		mockClerkClient(mockUpdateMetadata);
		const body = JSON.stringify({
			data: { id: 'user_29w83sxmDNGwOuEthce5gg56FcC', object: 'user', first_name: 'Example', public_metadata: {} },
			instance_id: 'ins_123',
			object: 'event',
			timestamp: 1654012591835,
			type: 'user.created'
		});
		const sentAt = new Date();

		const response = await POST({
			request: makeRequest(body, {
				'svix-timestamp': String(Math.floor(sentAt.getTime() / 1000)),
				'svix-signature': new RealWebhook(secret).sign('msg_123', sentAt, body)
			})
		});

		expect(response.status).toBe(200);
		expect(mockUpdateMetadata).toHaveBeenCalledWith('user_29w83sxmDNGwOuEthce5gg56FcC', {
			publicMetadata: { role: 'user' }
		});
	});

	it('does not override existing role on user.created', async () => {
		const mockUpdateMetadata = vi.fn();
		mockClerkClient(mockUpdateMetadata);
		mockValidSignature();
		const body = JSON.stringify({
			type: 'user.created',
			data: { id: 'user_admin', public_metadata: { role: 'admin' } }
		});

		const response = await POST({
			request: makeRequest(body)
		});

		expect(response.status).toBe(200);
		expect(mockUpdateMetadata).not.toHaveBeenCalled();
	});

	it('handles unknown event types gracefully', async () => {
		mockValidSignature();
		const body = JSON.stringify({
			type: 'session.ended',
			data: { id: 'sess_123' }
		});

		const response = await POST({
			request: makeRequest(body)
		});

		expect(response.status).toBe(200);
		const json = (await response.json()) as { success: boolean };
		expect(json.success).toBe(true);
		expect(logger.info).toHaveBeenCalledWith('webhook.clerk.unhandled_type', { type: 'session.ended' });
	});

	it('returns 500 if handler throws', async () => {
		mockClerkClient(vi.fn().mockRejectedValue(new Error('Clerk API down')));
		mockValidSignature();
		const body = JSON.stringify({
			type: 'user.created',
			data: { id: 'user_fail', public_metadata: {} }
		});

		const response = await POST({
			request: makeRequest(body)
		});

		expect(response.status).toBe(500);
		const json = (await response.json()) as { error: string };
		expect(json.error).toBe('Failed to process webhook');
		expect(logger.error).toHaveBeenCalledWith(
			'webhook.clerk.handler_error',
			expect.objectContaining({ type: 'user.created', error: 'Clerk API down' })
		);
	});
});
