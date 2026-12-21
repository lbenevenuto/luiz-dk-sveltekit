import { expect, it } from 'vitest';
import { generateNotes } from '@semantic-release/release-notes-generator';
import releaseConfig from './release.config.js';

it('lists commits in the release notes', async () => {
	const [, options] = releaseConfig.plugins.find(([name]) => name === '@semantic-release/release-notes-generator');

	const notes = await generateNotes(options, {
		cwd: process.cwd(),
		options: { repositoryUrl: 'https://github.com/lbenevenuto/luiz-dk-sveltekit' },
		lastRelease: { gitTag: 'v1.8.3' },
		nextRelease: { gitTag: 'v1.8.4', version: '1.8.4' },
		commits: [
			{ hash: '57c8441', message: 'fix(admin): prevent admins from removing their own admin access (#93)' },
			{ hash: 'c65f1b3', message: 'feat(analytics): show the link owner in the admin activity log (#86)' },
			{ hash: 'a1b2c3d', message: 'perf(db): drop the legacy index\n\nBREAKING CHANGE: old exports no longer load' }
		]
	});

	expect(notes).toContain('Bug Fixes');
	expect(notes).toContain('prevent admins from removing their own admin access');
	expect(notes).toContain('show the link owner in the admin activity log');
	expect(notes.match(/old exports no longer load/g)).toHaveLength(1);
	expect(notes.trimEnd()).toMatch(/\*\*Full Changelog\*\*: \S+\/compare\/v1\.8\.3\.\.\.v1\.8\.4$/);
});
