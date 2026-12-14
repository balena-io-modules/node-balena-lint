import { describe, it } from 'node:test';
import path from 'node:path';
import { expect } from 'chai';
import { createProject, runLint } from './fixture.ts';

const files = { 'src/ok.ts': "export const a = 'a';\n" };
const unformattedFiles = { 'src/unformatted.ts': 'export const a   =  "a"\n' };
const unformatted = `Error: File ${path.join('src', 'unformatted.ts')} hasn't been formatted with prettier`;

describe('unknown options', () => {
	it('rejects an unknown long option', async (t) => {
		const dir = await createProject(t, files);
		const { code, stderr } = await runLint(dir, ['src/', '--fx']);
		expect(stderr).to.include('Unknown argument: fx');
		expect(code).to.equal(1);
	});

	it('rejects an unknown short option', async (t) => {
		const dir = await createProject(t, files);
		const { code, stderr } = await runLint(dir, ['-x', 'src/']);
		expect(stderr).to.include('Unknown argument: x');
		expect(code).to.equal(1);
	});

	it('still accepts known options and paths', async (t) => {
		const dir = await createProject(t, files);
		const { code, stdout } = await runLint(dir, [
			'-i',
			'--no-fix',
			'-e',
			'ts',
			'src/',
		]);
		expect(stdout.trim()).to.equal('');
		expect(code).to.equal(0);
	});

	it('still prints the help', async (t) => {
		const dir = await createProject(t, files);
		const { code, stdout } = await runLint(dir, ['--help']);
		expect(stdout).to.include('Usage: balena-lint');
		expect(stdout).to.not.include('--typescript');
		expect(code).to.equal(0);
	});

	it('warns about removed options without swallowing paths', async (t) => {
		const dir = await createProject(t, unformattedFiles);
		const { code, stdout, stderr } = await runLint(dir, [
			'--typescript',
			'src/',
		]);
		expect(stderr).to.include(
			'Warning: --typescript has no effect and will be rejected in a future major version',
		);
		expect(stdout).to.include(unformatted);
		expect(code).to.equal(1);
	});

	it('warns about several removed options at once', async (t) => {
		const dir = await createProject(t, unformattedFiles);
		const { code, stdout, stderr } = await runLint(dir, [
			'--no-prettier',
			'--tests',
			'src/',
		]);
		expect(stderr).to.include(
			'Warning: --tests, --no-prettier have no effect and will be rejected in a future major version',
		);
		expect(stdout).to.include(unformatted);
		expect(code).to.equal(1);
	});
});
