import { describe, it } from 'node:test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { expect } from 'chai';
import { createProject, runLint } from './fixture.ts';

// Has a lint error, reported if balena-lint falls back to linting the
// whole project
const files = { 'other.ts': "let a = 'a';\nexport { a };\n" };

describe('paths without matching files', () => {
	it('fails for an empty directory', async (t) => {
		const dir = await createProject(t, files);
		await mkdir(path.join(dir, 'empty'));
		const { code, stdout, stderr } = await runLint(dir, ['empty/']);
		expect(stdout).not.to.include('other.ts');
		expect(stderr).to.include('No files matching empty/');
		expect(code).to.equal(1);
	});

	it('fails for a directory without files of the selected extensions', async (t) => {
		const dir = await createProject(t, {
			...files,
			'src/a.js': "export const a = 'a';\n",
		});
		const { code, stdout, stderr } = await runLint(dir, ['src/']);
		expect(stdout).not.to.include('other.ts');
		expect(stderr).to.include('No files matching src/');
		expect(stderr).to.include('ts, tsx');
		expect(code).to.equal(1);
	});
});
