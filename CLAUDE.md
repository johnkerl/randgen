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
| (none)           | Passphrases (`passphrase`)      |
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
- `words.txt` — the passphrase word list, one word per line. It is a standalone copy, with no link
  to any other app. `generators.js` loads it at runtime via `loadWordList()`; generators with
  `needsWords: true` wait for it. See "Word list" below.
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
  to the length field. It may also set `defaultLength`; otherwise the page default (20) applies.
- The length is remembered per generator, in local storage under
  `<page URL>:length:<generator id>`, since it means different things (characters, words, digits).
  This is the page's own code, not a Sliver `Persistent*` widget. The generator choice and the count
  are Sliver `Persistent*` widgets.
- `full-rando` requires at least one character from each of its four sets, except at lengths under
  4, where that's impossible.
- Sliver's `Persistent*` widgets scope their local-storage keys to the page URL.
- The page has to be served over http, as the word list is fetched.

## Word list

- `words.txt` has about 4500 words, each 4 to 7 letters and only `a` through `z`, with no duplicates.
  The README's "Word list" section says how it was derived and what was removed. It was reviewed
  by hand for offensive words, so be careful about adding words back.
- Keep the count in step: the README says it in three places, and the passphrase description in
  `generators.js` says it once, along with the approximate bits per word.
- The list is not the EFF diceware list. That list was looked at and not used: nothing from it is
  in `words.txt`, so its license (I believe CC BY 3.0 US) doesn't apply here.
- The source frequency list was found on the web, and where exactly isn't recorded.

## Sliver additions made for this app

- `CopyButton`: a `Button` which copies text from a callback to the clipboard.

## Repo

https://github.com/johnkerl/randgen
