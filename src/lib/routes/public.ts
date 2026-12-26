export const PUBLIC_ROUTES = [
	'/',
	'/about',
	'/login',
	'/register',
	'/forgot-password',
	'/sso-callback',
	'/403',
	'/shortener',
	'/api/v1/shorten'
];

export function isPublicRoute(pathname: string): boolean {
	if (PUBLIC_ROUTES.includes(pathname)) {
		return true;
	}

	if (pathname.startsWith('/s/')) return true;

	return false;
}
