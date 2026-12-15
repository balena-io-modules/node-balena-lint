import { describe, it } from 'node:test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { expect } from 'chai';
import { createProject, runLint } from './fixture.ts';

describe('balena-lint', () => {
	it('passes a clean, formatted file', async (t) => {
		const dir = await createProject(t, {
			'src/ok.ts': "export const a = 'a';\n",
		});
		const { code, stdout } = await runLint(dir, ['src/']);
		expect(stdout.trim()).to.equal('');
		expect(code).to.equal(0);
	});

	it('fails on lint errors', async (t) => {
		const dir = await createProject(t, {
			'src/bad.ts':
				'// eslint-disable-next-line prefer-const\nvar a = 1;\nexport { a };\n',
		});
		const { code, stdout } = await runLint(dir, ['src/']);
		expect(stdout).to.include('no-var');
		expect(code).to.equal(1);
	});

	it('fails on files that are not formatted with prettier', async (t) => {
		const dir = await createProject(t, {
			'src/unformatted.ts': 'export const a   =  "a"\n',
		});
		const { code, stdout } = await runLint(dir, ['src/']);
		expect(stdout).to.include(
			`Error: File ${path.join('src', 'unformatted.ts')} hasn't been formatted with prettier`,
		);
		expect(code).to.equal(1);
	});

	it('formats files with --fix', async (t) => {
		const dir = await createProject(t, {
			'src/unformatted.ts': 'export const a   =  "a"\n',
		});
		const { code } = await runLint(dir, ['--fix', 'src/']);
		expect(code).to.equal(0);
		expect(
			await readFile(path.join(dir, 'src', 'unformatted.ts'), 'utf8'),
		).to.equal("export const a = 'a';\n");
	});

	it('lints only .ts and .tsx files in directories by default', async (t) => {
		const dir = await createProject(t, {
			'src/a.ts': "export const a = 'a';\n",
			'src/b.tsx': "export const b = 'b';\n",
			'src/c.js': 'export const c   =  "c"\n',
		});
		const { code, stdout } = await runLint(dir, ['src/']);
		expect(stdout.trim()).to.equal('');
		expect(code).to.equal(0);
	});

	it('prints the default config with -p', async (t) => {
		const dir = await createProject(t, {});
		const { code, stdout } = await runLint(dir, ['-p']);
		expect(stdout).to.include('export default defineConfig(');
		expect(code).to.equal(0);
	});
});
