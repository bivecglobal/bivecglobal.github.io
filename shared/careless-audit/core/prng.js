/**
 * Deterministic bit-exact Mulberry32 PRNG (identical output in JS and Python 32-bit emulation).
 * Fixed domain seeds ensure bit-for-bit reproducible RPR splits, Bootstrap CIs, and MinHash.
 */

export const SEEDS = Object.freeze({
  RPR: 0x52505231,       // "RPR1" = 1380995633
  BOOT: 0x424F4F54,      // "BOOT" = 1112493908
  MINHASH: 0x4D494E48,   // "MINH" = 1296649800
  FISHER_MC: 0x46495348, // "FISH" = 1179209544
  DEMO: 0x42495645       // "BIVE" = 1112098373
});

export function createMulberry32(seed) {
  let a = seed >>> 0;
  return function nextFloat() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createMulberry32Uint32(seed) {
  let a = seed >>> 0;
  return function nextUint32() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
}

/**
 * In-place Fisher-Yates shuffle using a deterministic float PRNG in [0, 1).
 */
export function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}
