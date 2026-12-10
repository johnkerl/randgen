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

* **Hex tokens**: lowercase hexadecimal digits. The length is in characters, at 4 bits each.

* **URL-safe base64 tokens**: characters from the base64url alphabet (`A-Z`, `a-z`, `0-9`, `-`,
  and `_`), with no padding. The length is in characters, at 6 bits each.

* **Numeric PINs**: decimal digits, including `0` and `1`.

The passwords leave out characters which are easy to confuse with one another: uppercase `I` and
`O`, lowercase `l`, and the digits `0` and `1`. The length field applies only to the generators
above; it is greyed out for the others, and its label changes to say what the length counts.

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

Your choices of generator, length, and count are remembered in your browser's local storage.

## Hosted app

* [https://johnkerl.org/randgen](https://johnkerl.org/randgen)

## Source

* [https://github.com/johnkerl/randgen](https://github.com/johnkerl/randgen)

## JavaScript tooling

This app uses the [Sliver JavaScript library](https://github.com/johnkerl/sliver), including its
`CopyButton`. There is no build step, and no framework.
