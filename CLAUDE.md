# Random-Text Generator — CLAUDE.md

## What this is

A browser-based random-text generator: passwords, letter groups, and IPv4 addresses, hosted at
https://johnkerl.org/randgen. It is a web port of Python scripts kept in `~/scripts`:

- `one-offs/full-rando`, `one-offs/rand-alpha-num`
- `fundam/rand44`, `fundam/rand55`, `fundam/randipv4`

In the UI the generators have friendly names, but in the code they're identified by the script names
(`id` in `generators.js`, and the `<option>` values in `index.html`). The ids are also what's stored
in local storage for the dropdown, so renaming an id resets visitors' remembered selection.

| Script name      | Name in the UI                  |
|------------------|---------------------------------|
| `full-rando`     | Passwords with symbols          |
| `rand-alpha-num` | Alphanumeric passwords          |
| `rand44`         | Uppercase 4x4 with replacement  |
| `rand55`         | Uppercase 5x5 permutations      |
| `randipv4`       | IPv4 addresses                  |

The look and feel is meant to match `../word-finder` and `../pangram-checker`.

## Dev workflow

Start a local dev server:

```
npx http-server ~/website/randgen -p 9998 -c-1
```

Then open http://127.0.0.1:9998/index.html.

No build step: this is plain HTML + JavaScript. Edit and reload. The page uses ES modules, so it
must be served over http; opening `index.html` from `file://` won't work.

## Key files

- `index.html` — the app: markup, CSS, and the `RandGenApp` class.
- `generators.js` — the generator logic: `GENERATORS`, `getGenerator`, `randInt`, `choice`,
  `sample`. Plain ES module with no DOM use, so it can be imported from Node for testing.
- `sliver-*.js` — vendored copy of the Sliver JS library (from `~/website/sliver/sliver.js`), named
  with a date for cache-busting. To pick up Sliver changes, copy the file under a new dated name
  and update the import in `index.html`.

## Things to keep in sync

- The Python scripts and `generators.js` are meant to behave identically: same alphabets, same
  per-set requirements. If you change one, change the other, and the header comments and the
  generator descriptions in `generators.js` as well.
- The alphabets deliberately omit uppercase `I` and `O`, lowercase `l`, and the digits `0` and `1`.
- `rand-alpha-num` deliberately lists each digit twice.
- `full-rando` requires at least one character from each of its four sets, and a length of at least 8.
- Local-storage keys come from Sliver's `Persistent*` widgets and are scoped to the page URL.

## Sliver additions made for this app

- `CopyButton`: a `Button` which copies text from a callback to the clipboard.

## Repo

https://github.com/johnkerl/randgen
