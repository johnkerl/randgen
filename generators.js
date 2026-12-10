"use strict";

// Ports of the Python generators: fundam/rand44, fundam/rand55, fundam/randipv4,
// one-offs/full-rando, one-offs/rand-alpha-num, one-offs/rand-pw.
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

// rand-pw
const PW_ALL = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789#$&!."
const PW_LOWER = "abcdefghijkmnopqrstuvwxyz"
const PW_UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ"
const PW_DIGIT = "23456789"
const PW_SPECIAL = "#$&!."

// rand44 / rand55
const A_TO_Z = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
const A_TO_Z_NO_J = "ABCDEFGHIKLMNOPQRSTUVWXYZ"

const MAX_TRIES = 10000

// ----------------------------------------------------------------
// Each generator: id, label, description, usesLength, minLength (if usesLength), generate(length).

export const GENERATORS = [
  {
    id: "full-rando",
    label: "full-rando",
    description:
      "Password: lowercase, uppercase, digits, and the symbols !@#$%^&, with at least two of each kind. Easily confused characters (I O l 0 1) are left out.",
    usesLength: true,
    minLength: 8, // 2 each of 4 classes
    generate(length) {
      const accept = (w) =>
        countIn(w, FR_LOWERS) >= 2 &&
        countIn(w, FR_UPPERS) >= 2 &&
        countIn(w, FR_NUMBERS) >= 2 &&
        countIn(w, FR_SPECIALS) >= 2
      return generateAccepted(FR_ALL, length, accept, MAX_TRIES, "full-rando")
    },
  },
  {
    id: "rand-pw",
    label: "rand-pw",
    description:
      "Password: lowercase, uppercase, digits, and the symbols #$&!. , with at least one of each kind. Easily confused characters (I O l 0 1) are left out.",
    usesLength: true,
    minLength: 4,
    generate(length) {
      const accept = (w) =>
        countIn(w, PW_LOWER) >= 1 &&
        countIn(w, PW_UPPER) >= 1 &&
        countIn(w, PW_DIGIT) >= 1 &&
        countIn(w, PW_SPECIAL) >= 1
      return generateAccepted(PW_ALL, length, accept, MAX_TRIES, "rand-pw")
    },
  },
  {
    id: "rand-alpha-num",
    label: "rand-alpha-num",
    description: "Letters and digits, with no per-class requirements. Each digit is twice as likely as each letter. Easily confused characters (I O l 0 1) are left out.",
    usesLength: true,
    minLength: 1,
    generate(length) {
      return randomString(AN_ALL, length)
    },
  },
  {
    id: "rand44",
    label: "rand44",
    description: "Sixteen random uppercase letters, sampled with replacement, as four dash-separated groups of four.",
    usesLength: false,
    generate() {
      const word = () => randomString(A_TO_Z, 4)
      return [word(), word(), word(), word()].join("-")
    },
  },
  {
    id: "rand55",
    label: "rand55",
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
    label: "randipv4",
    description: "Uniformly distributed IPv4 address (every octet 0-255, so reserved ranges are included).",
    usesLength: false,
    generate() {
      return [randInt(256), randInt(256), randInt(256), randInt(256)].join(".")
    },
  },
]

export const DEFAULT_GENERATOR_ID = "full-rando"

export function getGenerator(id) {
  return GENERATORS.find((g) => g.id === id)
}
