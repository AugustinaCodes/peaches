// Builds the page for one ticket or session from its notes.
// Usage:  node build-page.js <folder>
// Reads   ~/learning/<folder>/notes.md
// Writes  ~/learning/<folder>/index.html

import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = process.argv[2];

// Only a plain folder name, so the script never writes outside ~/learning.
if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(folder ?? '')) {
    console.error('Usage: node build-page.js <folder>, for example PROJ-123');
    process.exit(1);
}

const NOTES_FILE = join(homedir(), 'learning', folder, 'notes.md');
const PAGE_FILE = join(homedir(), 'learning', folder, 'index.html');
const TEMPLATE_FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'page.html');

const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Turns one "## Topic" section of the notes into an object.
function readTopic(section) {
    const [title, ...lines] = section.split('\n');
    const getValue = (label) => {
        const start = `- **${label}:**`;
        const line = lines.find((text) => text.startsWith(start));
        return line ? line.slice(start.length).trim() : '';
    };
    const example = section.match(/^```.*\n([\s\S]*?)\n```/m);
    return {
        title: title.trim(),
        short: getValue('In short'),
        explained: getValue('Explained'),
        hard: getValue('Found hard'),
        result: getValue('Result').toLowerCase(),
        seen: getValue('Last seen'),
        review: getValue('Review on'),
        docs: getValue('Docs'),
        question: getValue('Question'),
        hint: getValue('Hint'),
        example: example ? example[1] : '',
    };
}

const notes = readFileSync(NOTES_FILE, 'utf8').replaceAll('\r\n', '\n');
const [intro, ...sections] = notes.split(/^## /m);
const title = intro.match(/^# (.+)/m)?.[1].trim() ?? folder;
const topics = sections.map(readTopic);

if (topics.length === 0) {
    console.error(`No topics found in ${NOTES_FILE}`);
    process.exit(1);
}

// "<" is escaped so that a note can never close the page's <script> tag.
const data = JSON.stringify(topics, null, 1).replaceAll('<', '\\u003c');
const page = readFileSync(TEMPLATE_FILE, 'utf8')
    .replaceAll('/*TITLE*/', () => escapeHtml(title))
    .replace('/*TOPICS*/', () => data);

writeFileSync(PAGE_FILE, page);
console.log(`Built ${PAGE_FILE} with ${topics.length} topic(s).`);
