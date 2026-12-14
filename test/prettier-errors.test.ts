import { describe, it } from 'node:test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { expect } from 'chai';
import { createProject, runLint } from './fixture.ts';

const files = {
	'src/broken.ts': 'export const s = (;\n',
	'src/unformatted.ts': 'export const a   =  "a"\n',
};

describe('prettier errors', () => {
	it('reports files prettier cannot parse and checks the rest', async (t) => {
		const dir = await createProject(t, files);
		const { code, stdout, stderr } = await runLint(dir, ['src/']);
		expect(stdout).to.include(
			`Error: Prettier could not process ${path.join('src', 'broken.ts')}: `,
		);
		expect(stdout).to.include(
			`Error: File ${path.join('src', 'unformatted.ts')} hasn't been formatted with prettier`,
		);
		expect(stdout + stderr).to.not.match(/^ {4}at /m);
		expect(code).to.equal(1);
	});

	it('formats the other files with --fix', async (t) => {
		const dir = await createProject(t, files);
		const { code, stdout, stderr } = await runLint(dir, ['--fix', 'src/']);
		expect(stdout).to.include(
			`Error: Prettier could not process ${path.join('src', 'broken.ts')}: `,
		);
		expect(stdout + stderr).to.not.match(/^ {4}at /m);
		expect(code).to.equal(1);
		expect(
			await readFile(path.join(dir, 'src', 'unformatted.ts'), 'utf8'),
		).to.equal("export const a = 'a';\n");
		expect(await readFile(path.join(dir, 'src', 'broken.ts'), 'utf8')).to.equal(
			files['src/broken.ts'],
		);
	});
});
