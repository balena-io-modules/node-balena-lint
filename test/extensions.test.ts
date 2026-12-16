import { describe, it } from 'node:test';
import path from 'node:path';
import { expect } from 'chai';
import { createProject, runLint } from './fixture.ts';

const files = {
	'src/a.js': 'export const a   =  "a"\n',
	'src/b.ts': 'export const b   =  "b"\n',
	'src/c.tsx': 'export const c   =  "c"\n',
};
const unformatted = (file: string) =>
	`Error: File ${path.join('src', file)} hasn't been formatted with prettier`;

describe('-e', () => {
	it('checks only the given extension', async (t) => {
		const dir = await createProject(t, files);
		const { code, stdout } = await runLint(dir, ['-e', 'js', 'src/']);
		expect(stdout).to.include(unformatted('a.js'));
		expect(stdout).to.not.include(unformatted('b.ts'));
		expect(stdout).to.not.include(unformatted('c.tsx'));
		expect(code).to.equal(1);
	});

	it('checks every extension when repeated', async (t) => {
		const dir = await createProject(t, files);
		const { code, stdout } = await runLint(dir, [
			'-e',
			'js',
			'-e',
			'ts',
			'src/',
		]);
		expect(stdout).to.include(unformatted('a.js'));
		expect(stdout).to.include(unformatted('b.ts'));
		expect(stdout).to.not.include(unformatted('c.tsx'));
		expect(code).to.equal(1);
	});

	it('keeps the default extensions when given no value', async (t) => {
		const dir = await createProject(t, files);
		const { code, stdout } = await runLint(dir, ['src/', '-e']);
		expect(stdout).to.not.include(unformatted('a.js'));
		expect(stdout).to.include(unformatted('b.ts'));
		expect(stdout).to.include(unformatted('c.tsx'));
		expect(code).to.equal(1);
	});
});
