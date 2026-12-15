#!/usr/bin/env bun

// The `peaches` command.
//   peaches install   link the skills into Claude Code and Copilot
//   peaches update    get the latest version, then link the skills again

import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, symlinkSync, unlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// The Peaches folder: your Git checkout, or the copy that Bun downloaded.
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGE = readPackage(ROOT);

// Where each agent looks for skills.
const SKILL_FOLDERS = [
    join(homedir(), '.claude', 'skills'), // Claude Code
    join(homedir(), '.agents', 'skills'), // GitHub Copilot CLI
];

function readPackage(folder) {
    return JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'));
}

// Run another program and stop if it fails.
function run(command, args, options = {}) {
    const result = spawnSync(command, args, { stdio: 'inherit', encoding: 'utf8', ...options });
    if (result.status !== 0) {
        throw new Error(`"${command} ${args.join(' ')}" failed`);
    }
    return result.stdout;
}

// Returns a link's target, or null if the path is not a link.
function getLinkTarget(path) {
    const stats = lstatSync(path, { throwIfNoEntry: false });
    return stats?.isSymbolicLink() ? resolve(dirname(path), readlinkSync(path)) : null;
}

// True if the link points to a skill in another copy of Peaches.
function isPeachesLink(target) {
    const packageFolder = resolve(target, '..', '..');
    return existsSync(join(packageFolder, 'package.json')) && readPackage(packageFolder).name === PACKAGE.name;
}

function linkSkill(skillFolder, link) {
    const target = getLinkTarget(link);
    const isTaken = lstatSync(link, { throwIfNoEntry: false }) !== undefined;

    if (target === skillFolder) {
        console.log(`  ok       ${link}`);
        return;
    }
    // Never touch something that Peaches did not create.
    if (isTaken && !(target && isPeachesLink(target))) {
        console.log(`  skipped  ${link} (something else is already there)`);
        return;
    }
    if (isTaken) {
        unlinkSync(link); // removes only the link, not the skill it points to
    }
    symlinkSync(skillFolder, link);
    console.log(`  linked   ${link}`);
}

function install() {
    console.log(`Installing skills from ${ROOT}`);
    SKILL_FOLDERS.forEach((folder) => mkdirSync(folder, { recursive: true }));

    for (const name of readdirSync(join(ROOT, 'skills')).sort()) {
        const skillFolder = join(ROOT, 'skills', name);

        // A folder without a SKILL.md is not a finished skill yet.
        if (existsSync(join(skillFolder, 'SKILL.md'))) {
            console.log(`${name}:`);
            SKILL_FOLDERS.forEach((folder) => linkSkill(skillFolder, join(folder, name)));
        }
    }
    console.log('Done. Start a new agent session to use new skills.');
}

function update() {
    if (existsSync(join(ROOT, '.git'))) {
        // A Git checkout: pull the latest commits.
        run('git', ['pull', '--ff-only'], { cwd: ROOT });
    } else {
        // Bun's copy: find the newest commit on GitHub and install that one.
        const gitUrl = PACKAGE.repository.url.replace('git+', '');
        const output = run('git', ['ls-remote', gitUrl, 'HEAD'], { stdio: ['ignore', 'pipe', 'inherit'] });
        const commit = output.split(/\s/)[0];
        run('bun', ['add', '--global', `${PACKAGE.repository.url}#${commit}`], { cwd: homedir() });
    }
    // Start the command again, so the new version does the installing.
    run('bun', [join(ROOT, 'bin', 'peaches.js'), 'install']);
}

const COMMANDS = { install, update };
const command = COMMANDS[process.argv[2]];

if (!command) {
    console.log('Usage: peaches install | peaches update');
    process.exit(1);
}

try {
    command();
} catch (error) {
    console.error(`Peaches: ${error.message}`);
    process.exit(1);
}
