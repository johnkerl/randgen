# Random-Text Generator

A browser-based random-text generator. Pick a generator, set a length and a count, and press
Generate; Copy puts the results on the clipboard. Nothing leaves the page: values are generated
locally, using the browser's `crypto.getRandomValues`.

The generators are JavaScript ports of some Python command-line scripts of mine:

* `full-rando` makes passwords from lowercase letters, uppercase letters, digits, and the symbols
  `!@#$%^&`, with at least one character from each of those four sets. The length must be at
  least 8.

* `rand-alpha-num` makes strings of letters and digits, with no per-set requirements. Each digit
  is twice as likely as each letter.

* `rand44` makes sixteen random uppercase letters, sampled with replacement, as four dash-separated
  groups of four.

* `rand55` makes a random permutation of the 25 uppercase letters other than J, as five
  dash-separated groups of five.

* `randipv4` makes uniformly distributed IPv4 addresses. Every octet is 0 through 255, so reserved
  ranges are included.

The password-style generators leave out characters which are easy to confuse with one another:
uppercase `I` and `O`, lowercase `l`, and the digits `0` and `1`. The length field applies only to
those generators; it is greyed out for the others.

Your choices of generator, length, and count are remembered in your browser's local storage.

## Hosted app

* [https://johnkerl.org/randgen](https://johnkerl.org/randgen)

## Source

* [https://github.com/johnkerl/randgen](https://github.com/johnkerl/randgen)

## JavaScript tooling

This app uses the [Sliver JavaScript library](https://github.com/johnkerl/sliver), including its
`CopyButton`. There is no build step, and no framework.
