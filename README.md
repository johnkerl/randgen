# Random-Text Generator

A browser-based random-text generator. Pick a generator, set a length and a count, and press
Generate; Copy puts the results on the clipboard. Nothing leaves the page: values are generated
locally, using the browser's `crypto.getRandomValues`.

The generators are grouped in the dropdown. Some are derived from Python command-line scripts of
mine, whose names are in parentheses below.

## Passwords and tokens

* **Passwords with symbols** (`full-rando`): lowercase letters, uppercase letters, digits, and the
  symbols `!@#$%^&`, with at least one character from each of those four sets. For lengths under
  4, which are too short for that, the requirement is dropped.

* **Alphanumeric passwords** (`rand-alpha-num`): letters and digits, with no per-set requirements.
  Each digit is twice as likely as each letter.

* **Passphrases**: random common English words joined by dashes, such as `prone-special-illness`.
  The default is 5 words. There are about 4500 words, so each adds about 12 bits of randomness, and
  five words is about 61 bits. A word can repeat. See "Word list" below.

* **Hex tokens**: lowercase hexadecimal digits. The length is in characters, at 4 bits each.

* **URL-safe base64 tokens**: characters from the base64url alphabet (`A-Z`, `a-z`, `0-9`, `-`,
  and `_`), with no padding. The length is in characters, at 6 bits each.

* **Numeric PINs**: decimal digits, including `0` and `1`.

The passwords leave out characters which are easy to confuse with one another: uppercase `I` and
`O`, lowercase `l`, and the digits `0` and `1`. The length field applies only to the generators
above; it is greyed out for the others, and its label changes to say what the length counts.
Each generator remembers its own length.

## Identifiers

* **UUIDs (version 4)**: random UUIDs, with 122 random bits.

* **UUIDs (version 7)**: time-ordered UUIDs, with a millisecond timestamp followed by random bits.
  Several made within the same millisecond aren't guaranteed to sort in creation order.

## Network

* **IPv4 addresses** (`randipv4`): uniformly distributed. Every octet is 0 through 255, so reserved
  ranges are included.

* **IPv6 addresses**: uniformly distributed, written out in full, with reserved ranges included.

* **MAC addresses**: six colon-separated hex bytes, as locally administered unicast addresses, so
  they won't collide with manufacturer-assigned ones.

## Other

* **Hex colors**: `#rrggbb`.

* **Uppercase 4x4 with replacement** (`rand44`): sixteen random uppercase letters, sampled with
  replacement, as four dash-separated groups of four.

* **Uppercase 5x5 permutations** (`rand55`): a random permutation of the 25 uppercase letters other
  than J, as five dash-separated groups of five.

## Word list

The passphrase words are in `words.txt`, one per line: about 4500 lowercase words of 4 to 7 letters,
using only the letters `a` through `z`. The aim is for the words to be common and comfortable to
read aloud, so that a passphrase is easy to read, say, and type.

I derived the list once, starting from a frequency-ranked list of about 10,000 common English
words that I found on the web, by keeping only these:

* Words of 4 to 7 letters, with letters only.
* Not plurals of another word in the list: `boats` is dropped when `boat` is present.
* Not proper nouns, nor `ascii`. I found these by checking against the
  [ENABLE word list](https://github.com/dolph/dictionary), a Scrabble dictionary. Common modern
  words absent from it, such as `email`, were kept.
* Not words which might be unpleasant to read aloud or to receive: profanity, slurs and insults,
  sexual or violent words, most words about death, drugs and alcohol, and most religious terms.
  I reviewed the whole list by hand for this.
* Not a set of the most obviously archaic words, such as `thou` and `whilst`. Some milder ones
  may remain.

With about 4500 words, each word adds about 12.1 bits of randomness, so five words is about 60.7 bits.

This app doesn't read the source lists: `words.txt` is a standalone copy, and can be edited by hand.
If you change the number of words, update the count and the bits-per-word figure here, and in the
passphrase description in `generators.js`.

Your choices of generator, length, and count are remembered in your browser's local storage.

## Hosted app

* [https://johnkerl.org/randgen](https://johnkerl.org/randgen)

## Source

* [https://github.com/johnkerl/randgen](https://github.com/johnkerl/randgen)

## JavaScript tooling

This app uses the [Sliver JavaScript library](https://github.com/johnkerl/sliver), including its
`CopyButton`. There is no build step, and no framework.
