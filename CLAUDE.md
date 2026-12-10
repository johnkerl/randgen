# Random-Text Generator — CLAUDE.md

## What this is

A browser-based random-text generator: passwords, letter groups, and IPv4 addresses, hosted at
https://johnkerl.org/randgen. It is a UI derived from Python scripts kept in `~/scripts`,
which were the original implementations:

- `one-offs/full-rando`, `one-offs/rand-alpha-num`
- `fundam/rand44`, `fundam/rand55`, `fundam/randipv4`

In the UI the generators have friendly names, but in the code they're identified by ids
(`id` in `generators.js`, and the `<option>` values in `index.html`). For the ones with a Python
script, the id is the script's name. The rest (tokens, PINs, UUIDs, IPv6, MAC addresses, colors)
have no script, and their ids are made up. The ids are also what's stored
in local storage for the dropdown, so renaming an id resets visitors' remembered selection.

| Script name      | Name in the UI                  |
|------------------|---------------------------------|
| `full-rando`     | Passwords with symbols          |
| `rand-alpha-num` | Alphanumeric passwords          |
| `rand44`         | Uppercase 4x4 with replacement  |
| `rand55`         | Uppercase 5x5 permutations      |
| `randipv4`       | IPv4 addresses                  |
| (none)           | Hex tokens (`hex-token`)        |
| (none)           | URL-safe base64 tokens (`base64url-token`) |
| (none)           | Numeric PINs (`pin`)            |
| (none)           | UUIDs, versions 4 and 7 (`uuid4`, `uuid7`) |
| (none)           | IPv6 addresses (`ipv6`)         |
| (none)           | MAC addresses (`mac`)           |
| (none)           | Hex colors (`hex-color`)        |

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

## Things to keep in mind

- The Python scripts were the starting point, but `generators.js` is not required to match them,
  and the two have drifted. For example, `full-rando` has no minimum length here, while the script
  may differ. Don't assume a change to one needs a change to the other.
- The password alphabets deliberately omit uppercase `I` and `O`, lowercase `l`, and the digits `0`
  and `1`.
- `rand-alpha-num` deliberately lists each digit twice.
- Each generator with `usesLength: true` also needs a `lengthLabel`, which is the text shown next
  to the length field.
- `full-rando` requires at least one character from each of its four sets, except at lengths under
  4, where that's impossible.
- Local-storage keys come from Sliver's `Persistent*` widgets and are scoped to the page URL.

## Sliver additions made for this app

- `CopyButton`: a `Button` which copies text from a callback to the clipboard.

## Repo

https://github.com/johnkerl/randgen
