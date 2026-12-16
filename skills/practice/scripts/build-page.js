// Builds the page for one practice set from its files.
// Usage:  node build-page.js <folder> <set>
// Reads   ~/learning/<folder>/<set>/
// Writes  ~/learning/<folder>/<set>.html

import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [folder, set] = process.argv.slice(2);

function stop(message) {
    console.error(message);
    process.exit(1);
}

// Only plain folder names, so the script never reads or writes outside ~/learning.
if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(folder ?? '') || !/^practice(-\d+)?$/.test(set ?? '')) {
    stop('Usage: node build-page.js <folder> <set>, for example PROJ-123 practice');
}

const SET_FOLDER = join(homedir(), 'learning', folder, set);
const PAGE_FILE = join(homedir(), 'learning', folder, `${set}.html`);
const TEMPLATE_FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'page.html');

const read = (file) => readFileSync(join(SET_FOLDER, file), 'utf8').replaceAll('\r\n', '\n');
const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const readme = read('README.md');
const [intro, ...sections] = readme.split(/^## /m);
const title = intro.match(/^# (.+)/m)?.[1].trim() ?? 'Practice';
const story = intro.replace(/^# .+/m, '').trim();
const questions = [...(sections.at(-1) ?? '').matchAll(/^\d+\. (.+)/gm)].map((match) => match[1]);

// "## 1. Name" in hints.md gives a step its short name and its hints.
const hintSections = new Map(
    [...read('hints.md').matchAll(/^## (\d+)\. (.+)\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)].map(([, number, name, body]) => [
        number,
        {
            name: name.trim(),
            hints: [...body.matchAll(/<summary>.*?<\/summary>([\s\S]*?)<\/details>/g)].map((match) => match[1].trim()),
        },
    ])
);

// Each row of the table in README.md is one step.
const steps = [...readme.matchAll(/^\| *(\d+) *\| *`([\w.-]+)` *\| *(.+?) *\| *([^|]+?) *\|$/gm)].map(([, number, file, about, time]) => {
    const section = hintSections.get(number);
    if (!section?.hints.length) stop(`hints.md has no hints for step ${number}`);
    return { number, file, about, time, ...section };
});

if (steps.length === 0) stop(`No steps found in the table in ${join(SET_FOLDER, 'README.md')}`);
if (questions.length === 0) stop('The last section of README.md has no numbered questions');

// Every check must fail on starter code. A pass means a weak check, or an answer that would end up on the page.
for (const { number } of steps) {
    const { stdout } = spawnSync(process.execPath, ['check.js', number], { cwd: SET_FOLDER, encoding: 'utf8' });
    const [, passed, failed] = stdout.match(/(\d+) passed, (\d+) failed/) ?? stop('check.js did not finish. Run it to see why.');
    if (passed !== '0') stop(`Step ${number}: ${passed} check(s) already pass. Make them stricter, or take the answers out.`);
    if (failed === '0') stop(`Step ${number} has no checks.`);
}

// Only these files go on the page, so answers.md never does.
const names = ['README.md', ...steps.map((step) => step.file), 'check.js', 'hints.md'];
const files = Object.fromEntries(names.map((name) => [name, read(name)]));

// "<" is escaped so that a file can never close the page's <script> tag.
const data = JSON.stringify({ folder, set, story, steps, questions, files }, null, 1).replaceAll('<', '\\u003c');
const page = readFileSync(TEMPLATE_FILE, 'utf8')
    .replaceAll('/*TITLE*/', () => escapeHtml(title))
    .replace('/*DATA*/', () => data);

writeFileSync(PAGE_FILE, page);
console.log(`Built ${PAGE_FILE} with ${steps.length} step(s).`);
