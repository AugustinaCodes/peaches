// A Vite plugin that shows the app as it was before a change.
// It serves the old version of every source file that the change modified.
// Nothing on disk is edited, and the repo is only read.
//
// Settings (environment variables):
//   VERIFY_SIDE  "before" or "after"
//   VERIFY_REPO  the Git repo to read the old files from
//   VERIFY_ROOT  the folder that is being rendered (the temporary copy, or the repo itself)
//   VERIFY_BASE  the "before" commit
//   VERIFY_HEAD  the "after" commit
//
// Use it in a temporary config, as the first plugin:
//   plugins: [serveBaseVersion(), ...otherPlugins]
//
// Not enough when the change deletes or renames files, or changes packages or build settings.
// The plugin stops in the first case. Use two full copies instead.

const { execFileSync } = require('node:child_process');
const { realpathSync } = require('node:fs');
const path = require('node:path');

const SOURCE_FILE = /\.(jsx?|tsx?|mjs|vue|svelte|css|less|scss)$/;

module.exports = function serveBaseVersion() {
    const { VERIFY_SIDE, VERIFY_REPO, VERIFY_ROOT, VERIFY_BASE, VERIFY_HEAD } = process.env;

    if (!['before', 'after'].includes(VERIFY_SIDE) || !VERIFY_REPO || !VERIFY_ROOT || !VERIFY_BASE || !VERIFY_HEAD) {
        throw new Error('Set VERIFY_SIDE, VERIFY_REPO, VERIFY_ROOT, VERIFY_BASE and VERIFY_HEAD');
    }

    const root = realpathSync(VERIFY_ROOT); // on a Mac, /tmp is a link, and Vite uses the real path
    const git = (...args) => execFileSync('git', ['-C', VERIFY_REPO, ...args], { encoding: 'utf8', maxBuffer: 1e8 });
    const filesWith = (filter) =>
        git('diff', '--name-only', '--no-renames', `--diff-filter=${filter}`, VERIFY_BASE, VERIFY_HEAD)
            .split('\n')
            .filter((file) => SOURCE_FILE.test(file));

    const deleted = filesWith('D');
    if (deleted.length > 0) {
        throw new Error(`The change deletes or renames files, so use two full copies: ${deleted.join(', ')}`);
    }

    const modified = new Set(filesWith('M'));
    const served = new Set();

    return {
        name: 'serve-base-version',
        enforce: 'pre',
        load(id) {
            const file = path.relative(root, id.split('?')[0]);
            if (VERIFY_SIDE !== 'before' || !modified.has(file)) return null;

            // Proof for the log that the old code was really used.
            if (!served.has(file)) console.log(`[before] ${file}`);
            served.add(file);
            return git('show', `${VERIFY_BASE}:${file}`);
        },
    };
};
