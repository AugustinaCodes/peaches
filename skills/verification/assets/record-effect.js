// Records an effect that is not on the screen, such as an analytics event, and shows it next to
// the screen in a labelled panel. For Cypress component tests. Copy it into the temporary copy of
// the repo, next to the temporary test, and import it from there. It is never part of the PR.
//
// Usage in a test:
//   import { startRecording, resetRecording, recorded, showRecorded } from './record-effect';
//   import { Tracker } from '<the module that sends the effect>';
//
//   beforeEach(() => {
//       // Stub the method on the class, so every instance is caught, also the ones the app
//       // creates itself. toEntry turns the method's arguments into one recorded entry.
//       startRecording(Tracker.prototype, 'send', (name, props) => ({ name, props }));
//   });
//
//   it('Save sends one event', () => {
//       resetRecording(); // right before the action, so earlier effects do not count
//       cy.contains('button', 'Save').click();
//       cy.wrap(null).should(() => expect(recorded('Saved')).to.have.length(1));
//       showRecorded('after Save', { name: 'Saved', hide: ['screenResolution'] });
//       cy.screenshot('saved-event', { capture: 'viewport' });
//   });

const PANEL_ID = 'recorded-by-test';

const recording = { entries: [] };

// The stubbed method returns a resolved promise, so callers that wait for it carry on.
// Pick the last method before the network, after the code has added its defaults and checks,
// so the recorded entry is what would really be sent.
export const startRecording = (owner, method, toEntry = (...args) => ({ args })) => {
    recording.entries = [];
    cy.document().then((doc) => doc.getElementById(PANEL_ID)?.remove());
    cy.stub(owner, method).callsFake((...args) => {
        recording.entries.push(toEntry(...args));
        return Promise.resolve();
    });
};

export const resetRecording = () =>
    cy.then(() => {
        recording.entries = [];
    });

// All entries, or only the ones whose `name` matches.
export const recorded = (name) =>
    name === undefined ? recording.entries : recording.entries.filter((entry) => entry.name === name);

// Shows the recorded entries in a fixed panel at the top left of the app, titled "Recorded by the
// test", so nobody mistakes it for the app's own UI. `hide` leaves out properties that only add
// noise, such as the screen size.
export const showRecorded = (title, { name, hide = [], width = 640 } = {}) =>
    cy.document().then((doc) => {
        doc.getElementById(PANEL_ID)?.remove();

        const panel = doc.createElement('div');
        panel.id = PANEL_ID;
        panel.setAttribute(
            'style',
            `position:fixed;left:16px;top:16px;width:${width}px;max-height:95vh;overflow:hidden;` +
                'z-index:2147483647;background:#fff;color:#111;border:3px solid #6b4fbb;' +
                'border-radius:8px;padding:14px 16px;font:13px/1.45 Menlo,monospace;' +
                'box-shadow:0 4px 18px rgba(0,0,0,.25)'
        );

        const heading = doc.createElement('div');
        heading.setAttribute('style', 'font:bold 15px sans-serif;margin-bottom:8px;color:#6b4fbb');
        heading.textContent = `Recorded by the test: ${title}`;

        const withoutHidden = (value) => {
            if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
            return Object.fromEntries(Object.entries(value).filter(([key]) => !hide.includes(key)));
        };
        const entries = recorded(name).map(({ props, ...rest }) =>
            props === undefined ? rest : { ...rest, ...withoutHidden(props) }
        );

        const body = doc.createElement('pre');
        body.setAttribute('style', 'margin:0;white-space:pre-wrap');
        body.textContent = entries.length > 0 ? JSON.stringify(entries, null, 2) : 'Nothing was recorded.';

        panel.append(heading, body);
        doc.body.append(panel);
    });
