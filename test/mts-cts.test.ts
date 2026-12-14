import { describe, it } from 'node:test';
import path from 'node:path';
import { expect } from 'chai';
import { createProject, runLint } from './fixture.ts';

describe('.mts and .cts files', () => {
	it('are checked by default', async (t) => {
		const dir = await createProject(t, {
			'src/a.mts': 'export const a   =  "a"\n',
			'src/b.cts': 'export const b   =  "b"\n',
		});
		const { code, stdout } = await runLint(dir, ['src/']);
		for (const file of ['a.mts', 'b.cts']) {
			expect(stdout).to.include(
				`Error: File ${path.join('src', file)} hasn't been formatted with prettier`,
			);
		}
		expect(code).to.equal(1);
	});

	it('are linted by ESLint', async (t) => {
		const dir = await createProject(t, {
			'src/a.mts': 'var a = 1;\nexport { a };\n',
			'src/b.cts': 'var b = 1;\nexport { b };\n',
			// Without any matched file, ESLint would lint the whole directory
			'src/c.ts': "export const c = 'c';\n",
		});
		const { code, stdout } = await runLint(dir, ['src/']);
		// stylish prints each file's path followed by its problems
		expect(stdout).to.match(/a\.mts\n.*no-var/);
		expect(stdout).to.match(/b\.cts\n.*no-var/);
		expect(code).to.equal(1);
	});
});
