"use strict";

// Derived from the Python generators fundam/rand44, fundam/rand55, fundam/randipv4,
// one-offs/full-rando, and one-offs/rand-alpha-num. The JavaScript need not match them exactly.
// The other generators (tokens, PINs, UUIDs, IPv6, MAC addresses, colors) have no Python
// counterpart.
//
// Randomness is from crypto.getRandomValues, not Math.random.

// ----------------------------------------------------------------
// Uniform integer in [0, n), without modulo bias.
export function randInt(n) {
  if (!Number.isInteger(n) || n < 1 || n > 0x100000000) {
    throw new Error("randInt: n must be an integer in 1..2^32; got " + n)
  }
  const limit = Math.floor(0x100000000 / n) * n // largest multiple of n that fits in 2^32
  const buf = new Uint32Array(1)
  while (true) {
    crypto.getRandomValues(buf)
    if (buf[0] < limit) {
      return buf[0] % n
    }
  }
}

// The word list for passphrases, from words.txt. It's loaded separately since it's data, not code:
// call loadWordList() once, or setWordList() directly, e.g. from tests.
let wordList = null

export function setWordList(words) {
  wordList = words
}

export function wordListLoaded() {
  return wordList !== null
}

export async function loadWordList(url) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(url + ": HTTP " + response.status)
  }
  const text = await response.text()
  const words = text.split("\n").map((line) => line.trim()).filter((line) => line.length > 0)
  if (words.length === 0) {
    throw new Error(url + ": no words found")
  }
  setWordList(words)
}

export function randomBytes(n) {
  const bytes = new Uint8Array(n)
  crypto.getRandomValues(bytes)
  return bytes
}

function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

export function choice(string) {
  return string[randInt(string.length)]
}

// random.sample(population, k) -- partial Fisher-Yates, no replacement.
export function sample(string, k) {
  const a = [...string]
  for (let i = 0; i < k; i++) {
    const j = i + randInt(a.length - i)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, k)
}

function randomString(alphabet, length) {
  let out = ""
  for (let i = 0; i < length; i++) {
    out += choice(alphabet)
  }
  return out
}

// Rejection-sample until accept(candidate) is true.
function generateAccepted(alphabet, length, accept, maxTries, name) {
  for (let t = 0; t < maxTries; t++) {
    const candidate = randomString(alphabet, length)
    if (accept(candidate)) {
      return candidate
    }
  }
  throw new Error(name + ": could not satisfy constraints at length " + length + " after " + maxTries + " tries")
}

function countIn(word, charSet) {
  let n = 0
  for (const c of word) {
    if (charSet.includes(c)) {
      n++
    }
  }
  return n
}

// ----------------------------------------------------------------
// Alphabets are copied verbatim from the Python. Easily confused characters are omitted on purpose:
// uppercase I and O, lowercase l, and the digits 0 and 1.

// full-rando
const FR_LOWERS   = "abcdefghijkmnopqrstuvwxyz"
const FR_UPPERS   = "ABCDEFGHJKLMNPQRSTUVWXYZ"
const FR_NUMBERS  = "23456789"
const FR_SPECIALS = "!@#$%^&"
const FR_ALL      = FR_LOWERS + FR_UPPERS + FR_NUMBERS + FR_SPECIALS

// rand-alpha-num: the digits are deliberately listed twice, so each digit is twice as likely as
// each letter (digits are a quarter of the output rather than about a seventh).
const AN_ALL = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ2345678923456789"

// rand44 / rand55
const A_TO_Z = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
const A_TO_Z_NO_J = "ABCDEFGHIKLMNOPQRSTUVWXYZ"

const MAX_TRIES = 10000

const HEX_DIGITS = "0123456789abcdef"
const DIGITS = "0123456789"
const BASE64URL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"

// 16 bytes -> 8-4-4-4-12 hex groups.
function formatUUID(bytes) {
  const h = toHex(bytes)
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20, 32)].join("-")
}

// ----------------------------------------------------------------
// Each generator has:
// * id: the Python script's name, for those with one; also the stored dropdown value
// * label: shown to the user
// * description: shown under the controls
// * usesLength, and if so lengthLabel (the text next to the length field), and optionally
//   defaultLength (else the page's default applies). The length is remembered per generator.
// * needsWords, if it needs the word list to be loaded first
// * generate(length)

export const GENERATORS = [
  {
    id: "full-rando",
    label: "Passwords with symbols",
    description:
      "Password: lowercase, uppercase, digits, and the symbols !@#$%^&, with at least one of each kind. Lengths under 4 are too short to have one of each, so for those the requirement is dropped. Easily confused characters (I O l 0 1) are left out.",
    usesLength: true,
    lengthLabel: "Password length",
    generate(length) {
      // One character from each of four sets needs a length of at least 4.
      if (length < 4) {
        return randomString(FR_ALL, length)
      }
      const accept = (w) =>
        countIn(w, FR_LOWERS) >= 1 &&
        countIn(w, FR_UPPERS) >= 1 &&
        countIn(w, FR_NUMBERS) >= 1 &&
        countIn(w, FR_SPECIALS) >= 1
      return generateAccepted(FR_ALL, length, accept, MAX_TRIES, "Passwords with symbols")
    },
  },
  {
    id: "rand-alpha-num",
    label: "Alphanumeric passwords",
    description: "Letters and digits, with no per-class requirements. Each digit is twice as likely as each letter. Easily confused characters (I O l 0 1) are left out.",
    usesLength: true,
    lengthLabel: "Password length",
    generate(length) {
      return randomString(AN_ALL, length)
    },
  },
  {
    id: "passphrase",
    label: "Passphrases",
    description: "Random common English words joined by dashes. The words are 4 to 7 letters long, drawn independently from a list of about 4500 words, so each word adds about 12 bits of randomness: five words is about 61 bits. A word can repeat.",
    usesLength: true,
    lengthLabel: "Word count",
    defaultLength: 5,
    needsWords: true,
    generate(length) {
      const words = []
      for (let i = 0; i < length; i++) {
        words.push(wordList[randInt(wordList.length)])
      }
      return words.join("-")
    },
  },
  {
    id: "hex-token",
    label: "Hex tokens",
    description: "Random lowercase hexadecimal digits (0-9, a-f), uniformly distributed. The length is in characters, so each character is 4 bits.",
    usesLength: true,
    lengthLabel: "Length (characters)",
    generate(length) {
      return randomString(HEX_DIGITS, length)
    },
  },
  {
    id: "base64url-token",
    label: "URL-safe base64 tokens",
    description: "Random characters from the base64url alphabet (A-Z, a-z, 0-9, - and _), uniformly distributed, and with no padding. The length is in characters, so each character is 6 bits.",
    usesLength: true,
    lengthLabel: "Length (characters)",
    generate(length) {
      return randomString(BASE64URL, length)
    },
  },
  {
    id: "pin",
    label: "Numeric PINs",
    description: "Random decimal digits, 0-9, uniformly distributed. Unlike the passwords, these include 0 and 1.",
    usesLength: true,
    lengthLabel: "PIN length (digits)",
    generate(length) {
      return randomString(DIGITS, length)
    },
  },
  {
    id: "uuid4",
    label: "UUIDs (version 4)",
    description: "Random UUIDs, as in RFC 9562: 122 random bits, with the version and variant bits set.",
    usesLength: false,
    generate() {
      const b = randomBytes(16)
      b[6] = (b[6] & 0x0f) | 0x40 // version 4
      b[8] = (b[8] & 0x3f) | 0x80 // variant 10
      return formatUUID(b)
    },
  },
  {
    id: "uuid7",
    label: "UUIDs (version 7)",
    description: "Time-ordered UUIDs, as in RFC 9562: a 48-bit millisecond Unix timestamp, then random bits. These sort by creation time; several made in the same millisecond are not guaranteed to sort in order.",
    usesLength: false,
    generate() {
      const b = randomBytes(16)
      // Big-endian 48-bit millisecond timestamp. Division, not bit-shifts: JS shifts are 32-bit.
      let ms = Date.now()
      for (let i = 5; i >= 0; i--) {
        b[i] = ms % 256
        ms = Math.floor(ms / 256)
      }
      b[6] = (b[6] & 0x0f) | 0x70 // version 7
      b[8] = (b[8] & 0x3f) | 0x80 // variant 10
      return formatUUID(b)
    },
  },
  {
    id: "rand44",
    label: "Uppercase 4x4 with replacement",
    description: "Sixteen random uppercase letters, sampled with replacement, as four dash-separated groups of four.",
    usesLength: false,
    generate() {
      const word = () => randomString(A_TO_Z, 4)
      return [word(), word(), word(), word()].join("-")
    },
  },
  {
    id: "rand55",
    label: "Uppercase 5x5 permutations",
    description:
      "A random permutation of the 25 uppercase letters excluding J, as five dash-separated groups of five.",
    usesLength: false,
    generate() {
      const x = sample(A_TO_Z_NO_J, 25).join("")
      return [x.slice(0, 5), x.slice(5, 10), x.slice(10, 15), x.slice(15, 20), x.slice(20, 25)].join("-")
    },
  },
  {
    id: "randipv4",
    label: "IPv4 addresses",
    description: "Uniformly distributed IPv4 address (every octet 0-255, so reserved ranges are included).",
    usesLength: false,
    generate() {
      return [randInt(256), randInt(256), randInt(256), randInt(256)].join(".")
    },
  },
  {
    id: "ipv6",
    label: "IPv6 addresses",
    description: "Uniformly distributed IPv6 addresses, written out in full as eight groups of four hex digits. Reserved ranges are included.",
    usesLength: false,
    generate() {
      const h = toHex(randomBytes(16))
      const groups = []
      for (let i = 0; i < 32; i += 4) {
        groups.push(h.slice(i, i + 4))
      }
      return groups.join(":")
    },
  },
  {
    id: "mac",
    label: "MAC addresses",
    description: "Random MAC addresses, as six colon-separated hex bytes. These are locally administered unicast addresses (the first byte's two low bits are set to 10), so they won't collide with manufacturer-assigned ones.",
    usesLength: false,
    generate() {
      const b = randomBytes(6)
      b[0] = (b[0] & 0xfc) | 0x02
      return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join(":")
    },
  },
  {
    id: "hex-color",
    label: "Hex colors",
    description: "Random 24-bit colors, written as #rrggbb.",
    usesLength: false,
    generate() {
      return "#" + toHex(randomBytes(3))
    },
  },
]

export const DEFAULT_GENERATOR_ID = "full-rando"

export function getGenerator(id) {
  return GENERATORS.find((g) => g.id === id)
}
