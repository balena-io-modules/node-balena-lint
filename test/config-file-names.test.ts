import { describe, it } from 'node:test';
import { expect } from 'chai';
import { createProject, runLint } from './fixture.ts';

const files = {
	'src/a.ts': "let a = 'a';\nexport { a };\n",
};

describe('project config file names', () => {
	it('reports the rule without a project config', async (t) => {
		const dir = await createProject(t, files);
		const { code, stdout } = await runLint(dir, ['src/']);
		expect(stdout).to.include('prefer-const');
		expect(code).to.equal(1);
	});

	it('uses an eslint.config.mjs', async (t) => {
		const dir = await createProject(t, {
			...files,
			'eslint.config.mjs':
				"export default [{ rules: { 'prefer-const': 'off' } }];\n",
		});
		const { code, stdout } = await runLint(dir, ['src/']);
		expect(stdout.trim()).to.equal('');
		expect(code).to.equal(0);
	});

	it('uses an eslint.config.cjs', async (t) => {
		const dir = await createProject(t, {
			...files,
			'eslint.config.cjs':
				"module.exports = [{ rules: { 'prefer-const': 'off' } }];\n",
		});
		const { code, stdout } = await runLint(dir, ['src/']);
		expect(stdout.trim()).to.equal('');
		expect(code).to.equal(0);
	});

	it('prefers eslint.config.js over eslint.config.mjs', async (t) => {
		const dir = await createProject(t, {
			...files,
			'eslint.config.js': 'export default [];\n',
			'eslint.config.mjs':
				"export default [{ rules: { 'prefer-const': 'off' } }];\n",
		});
		const { code, stdout } = await runLint(dir, ['src/']);
		expect(stdout).to.include('prefer-const');
		expect(code).to.equal(1);
	});
});
