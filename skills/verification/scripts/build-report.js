// Builds the preview page and the PR comment from one report.
// Usage:  node build-report.js <folder> [urls.json]
// Reads   <folder>/report.json and its images
// Writes  <folder>/index.html and <folder>/comment.md
//
// urls.json is optional: { "before-default.png": "https://..." }. With it, the comment uses those
// links. Without it, the comment uses the local file names, as `gh pr comment --attach` needs.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [folder, urlsFile] = process.argv.slice(2);

function stop(message) {
    console.error(message);
    process.exit(1);
}

if (!folder) stop('Usage: node build-report.js <folder> [urls.json]');

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const { title, intro, states = [], findings = [] } = readJson(join(folder, 'report.json'));
const urls = urlsFile ? readJson(urlsFile) : null;

if (!title || !intro) stop('report.json needs a title and an intro');
if (states.length === 0) stop('report.json needs at least one state');

// A state is a before and after pair, unless it is "only": "after" or names its own images.
// Findings name their own images.
function stateImages(state) {
    if (state.images) return state.images;
    if (state.only === 'after') return [{ file: `after-${state.id}.png`, label: 'After' }];
    if (state.only) stop(`"only" can be only "after", in state ${state.id}`);
    return [
        { file: `before-${state.id}.png`, label: 'Before' },
        { file: `after-${state.id}.png`, label: 'After' },
    ];
}

const sections = [
    ...states.map((state) => ({ ...state, images: stateImages(state) })),
    ...findings.map((finding) => ({ images: [], ...finding, isFinding: true })),
];
const hasPair = sections.some((section) => !section.isFinding && section.images.length === 2);

const images = sections.flatMap((section) => section.images.map((image) => image.file));
const badName = images.find((file) => !/^[\w-]+\.png$/.test(file));
if (badName) stop(`Use only letters, numbers, "-" and "_" in image names: ${badName}`);

const missing = images.filter((file) => !existsSync(join(folder, file)));
if (missing.length > 0) stop(`Missing images: ${missing.join(', ')}`);

const withoutUrl = urls ? images.filter((file) => !urls[file]) : [];
if (withoutUrl.length > 0) stop(`No link in ${urlsFile} for: ${withoutUrl.join(', ')}`);

// The comment: pairs go side by side in a table, anything else goes one below the other.
const link = ({ file, label }, section) => `![${section.title}: ${label}](${urls ? urls[file] : `./${file}`})`;

function commentImages(section) {
    if (section.images.length === 2) {
        const [left, right] = section.images;
        return `| ${left.label} | ${right.label} |\n|---|---|\n| ${link(left, section)} | ${link(right, section)} |`;
    }
    return section.images.map((image) => `${image.label}:\n${link(image, section)}`).join('\n\n');
}

const commentSection = (section) => [`### ${section.title}`, section.text, commentImages(section)].filter(Boolean).join('\n\n');
const isFinding = (section) => section.isFinding;
const comment = [
    hasPair ? '## Before and after' : '## Screenshots',
    intro,
    ...sections.filter((section) => !isFinding(section)).map(commentSection),
    ...(findings.length > 0 ? ['## Found while comparing'] : []),
    ...sections.filter(isFinding).map(commentSection),
].join('\n\n');

// The page. "<" is escaped so that text can never close the page's <script> tag.
const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const template = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'page.html'), 'utf8');
const page = template
    .replaceAll('/*TITLE*/', () => escapeHtml(title))
    .replace('/*DATA*/', () => JSON.stringify({ intro, sections }, null, 1).replaceAll('<', '\\u003c'));

writeFileSync(join(folder, 'comment.md'), `${comment}\n`);
writeFileSync(join(folder, 'index.html'), page);
console.log(`Built index.html and comment.md with ${states.length} state(s), ${findings.length} finding(s) and ${images.length} image(s).`);
