# Screenshots with Cypress component tests

Each of these gave a wrong result the first time this was done.

## Setup

- Put the temporary config **inside the copy**, next to the real one. A config in another folder breaks relative paths, such as the coverage settings.
- Load the real config and change only what you need: the plugin, `screenshotsFolder`, the window size and `trashAssetsBeforeRuns`.
- Set `CYPRESS_CACHE_FOLDER` to a temporary folder, so the copy does not change their Cypress installation. If the repo needs a Cypress version that is not installed, install that version into the temporary folder (`npx cypress install`).
- Cypress 16 removed `Cypress.env()`. Write the side into the temporary test instead.
- Run the two sides one after the other, with the same test.

## Wrong pictures without an error

| What you see | Why | What to do |
|---|---|---|
| A menu is missing from the picture | Cypress scrolled before the click, and the menu closes on scroll | Use a taller window and pass `{ scrollBehavior: false }` to clicks |
| A switch did not change | The same scroll, so the click missed | Assert the new state, such as `should('not.be.checked')`, before the capture |
| A tooltip is missing, although the test found it | `cy.screenshot()` changes the page, and the hover ends | Capture with the browser's own command (below) |
| A help message covers the screen | It opens on the first visit | Close it as a step, on both sides |
| A panel the test added covers a button in the next test | Cypress keeps the page between tests in the same file | Remove the panel in `beforeEach` |
| A field has no input to type into | Inline edit fields show plain text until they are clicked | Click the field open, then type |
| A picture was centre-cropped | macOS `sips --cropOffset` ignores an offset of 0 | Use 1 instead of 0 |

## A screen that loads a third-party script

Maps, chat widgets and payment forms load a script from another site. In a test that request may fail, need a key, or send data out.

1. Block the request: `cy.intercept('https://<their host>/**', { forceNetworkError: true })`.
2. If the library still needs its global object, put an inert stand-in on `window` before mounting: an object whose every property, call and constructor returns another stand-in. Give real empty methods to any class whose prototype the library copies or extends, because a stand-in has no methods to copy.
3. Say in the report that this area is empty because it was replaced, and check that the states you show do not depend on it.

```js
const makeInertStub = () => {
    const stub = new Proxy(function inert() {}, {
        get: (_target, key) => {
            if (key === 'then') return undefined; // so it is not treated as a promise
            if (key === Symbol.toPrimitive) return () => 0;
            return stub;
        },
        apply: () => stub,
        construct: () => stub,
    });
    return stub;
};
```

## Capture a hover

First try `trigger('mouseover')` and assert that the tooltip is visible (`should('be.visible')`), then capture with `cy.screenshot()` and look at the image. Some tooltips stay open; use the method below only when the tooltip is missing from the image.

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
