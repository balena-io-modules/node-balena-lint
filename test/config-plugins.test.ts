import { describe, it } from 'node:test';
import { ESLint } from 'eslint';
import { expect } from 'chai';
import baseConfig from '../config/eslint.config.js';

describe('config/eslint.config.js', () => {
	it('registers no unused plugin aliases or no-op rules', async () => {
		const eslint = new ESLint({ baseConfig, overrideConfigFile: true });
		const config = await eslint.calculateConfigForFile('src/index.ts');
		expect(config?.plugins).to.not.have.property('typescriptEslint');
		expect(config?.plugins).to.not.have.property('chaiFriendly');
		expect(config?.rules).to.not.have.property('id-match');
	});
});
