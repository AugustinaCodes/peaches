# Screenshots with Cypress component tests

Each of these gave a wrong result the first time this was done.

## Setup

- Put the temporary config **inside the copy**, next to the real one. A config in another folder breaks relative paths, such as the coverage settings.
- Load the real config and change only what you need: the plugin, `screenshotsFolder`, the window size and `trashAssetsBeforeRuns`.
- Set `CYPRESS_CACHE_FOLDER` to a temporary folder, so the copy does not change their Cypress installation.
- Cypress 16 removed `Cypress.env()`. Write the side into the temporary test instead.
- Run the two sides one after the other, with the same test.

## Wrong pictures without an error

| What you see | Why | What to do |
|---|---|---|
| A menu is missing from the picture | Cypress scrolled before the click, and the menu closes on scroll | Use a taller window and pass `{ scrollBehavior: false }` to clicks |
| A switch did not change | The same scroll, so the click missed | Assert the new state, such as `should('not.be.checked')`, before the capture |
| A tooltip is missing, although the test found it | `cy.screenshot()` changes the page, and the hover ends | Capture with the browser's own command (below) |
| A help message covers the screen | It opens on the first visit | Close it as a step, on both sides |

## Capture a hover

This needs `realHover` from `cypress-real-events`, and a small `save` task in the config that writes the base64 data to a file.

```js
const captureHover = (name, { x, y, width, height }) =>
    cy.window().then((win) => {
        const frames = [...window.top.document.querySelectorAll('iframe')];
        const frame = frames.find((item) => item.contentWindow === win || item.className.includes('aut'));
        const box = frame.getBoundingClientRect();
        const zoom = box.width / win.innerWidth; // Cypress shows the app smaller than its real size
        const clip = { x: box.x + x * zoom, y: box.y + y * zoom, width: width * zoom, height: height * zoom, scale: 1 / zoom };

        return Cypress.automation('remote:debugger:protocol', {
            command: 'Page.captureScreenshot',
            params: { format: 'png', clip },
        });
    }).then(({ data }) => cy.task('save', { name, data }));
```

For everything else use `cy.screenshot(name, { capture: 'viewport', clip })`, with the same `clip` on both sides.

## Measure alignment

Compare the vertical middle of the text itself, not of the box around it. Use a `Range` on the text node and read `getBoundingClientRect()`. Do it on both sides.
