import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ env: {} }));

import { load } from './+layout.server';

const runLoad = (cookies: Record<string, string>) =>
	load({
		cookies: { getAll: () => Object.entries(cookies).map(([name, value]) => ({ name, value })) }
	} as unknown as Parameters<typeof load>[0]);

describe('root layout load', () => {
	it.each([
		['no Clerk cookie', {}, false],
		['a signed-out visitor', { __client_uat: '0', __client_uat_x1Y2z3: '0' }, false],
		['a signed-in visitor', { __client_uat: '1797978000' }, true],
		[
			'a signed-in visitor with only the suffixed cookie',
			{ __client_uat: '0', __client_uat_x1Y2z3: '1797978000' },
			true
		]
	])('reads the session hint for %s', async (_label, cookies, mayBeSignedIn) => {
		expect(await runLoad(cookies)).toMatchObject({ mayBeSignedIn });
	});
});
