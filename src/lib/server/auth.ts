import { error } from '@sveltejs/kit';

type SignedInLocals = App.Locals & {
	auth: { userId: string; user: NonNullable<App.Locals['auth']['user']> };
};

export function requireAuth(locals: App.Locals): asserts locals is SignedInLocals {
	if (!locals.auth.userId) {
		throw error(401, 'Unauthorized. Please sign in.');
	}
}

export function requireAdmin(locals: App.Locals): asserts locals is SignedInLocals {
	requireAuth(locals);
	if (locals.auth.role !== 'admin') {
		throw error(403, 'Forbidden. Admin access required.');
	}
}
