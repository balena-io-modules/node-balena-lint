import type { TestContext } from 'node:test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { text } from 'node:stream/consumers';

const bin = path.join(import.meta.dirname, '..', 'bin', 'balena-lint');

const defaultFiles = {
	'package.json': JSON.stringify({ name: 'fixture', type: 'module' }),
	'tsconfig.json': JSON.stringify({
		compilerOptions: {
			strict: true,
			module: 'nodenext',
			noEmit: true,
			allowJs: true,
		},
		include: ['**/*'],
	}),
};

/**
 * Creates a project in a temporary directory, removed after the test.
 * Every file is included by its tsconfig.json, so type-aware rules work.
 */
export const createProject = async (
	t: TestContext,
	files: Record<string, string>,
): Promise<string> => {
	const dir = await mkdtemp(path.join(tmpdir(), 'balena-lint-test-'));
	t.after(() => rm(dir, { recursive: true, force: true }));
	for (const [name, content] of Object.entries({ ...defaultFiles, ...files })) {
		const filePath = path.join(dir, name);
		await mkdir(path.dirname(filePath), { recursive: true });
		await writeFile(filePath, content);
	}
	return dir;
};

/** Runs the built balena-lint CLI with `cwd` as the working directory */
export const runLint = async (cwd: string, args: string[]) => {
	const child = spawn(process.execPath, [bin, ...args], { cwd });
	const [stdout, stderr, [code]] = await Promise.all([
		text(child.stdout),
		text(child.stderr),
		once(child, 'close') as Promise<[number | null]>,
	]);
	return { code, stdout, stderr };
};
