const SHA256_IV = new Int32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);

const SHA256_K = new Int32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

const AES_SBOX: Uint8Array = (() => {
  const sbox = new Uint8Array(256);
  let p = 1;
  let q = 1;
  do {
    p = p ^ (p << 1) ^ (p & 0x80 ? 0x1b : 0);
    p &= 0xff;
    q ^= q << 1;
    q ^= q << 2;
    q ^= q << 4;
    q ^= q & 0x80 ? 0x09 : 0;
    q &= 0xff;
    const xformed =
      q ^
      ((q << 1) | (q >>> 7)) ^
      ((q << 2) | (q >>> 6)) ^
      ((q << 3) | (q >>> 5)) ^
      ((q << 4) | (q >>> 4)) ^
      0x63;
    sbox[p] = xformed & 0xff;
  } while (p !== 1);
  sbox[0] = 0x63;
  return sbox;
})();

function sha256Compress(state: Int32Array, blockWords: Int32Array, w: Int32Array): void {
  for (let i = 0; i < 16; i += 1) {
    w[i] = blockWords[i]!;
  }
  for (let i = 16; i < 64; i += 1) {
    const w15 = w[i - 15]!;
    const w2 = w[i - 2]!;
    const s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3);
    const s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10);
    w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) | 0;
  }

  let a = state[0]!;
  let b = state[1]!;
  let c = state[2]!;
  let d = state[3]!;
  let e = state[4]!;
  let f = state[5]!;
  let g = state[6]!;
  let h = state[7]!;

  for (let i = 0; i < 64; i += 1) {
    const s1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
    const ch = (e & f) ^ (~e & g);
    const temp1 = (h + s1 + ch + SHA256_K[i]! + w[i]!) | 0;
    const s0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
    const maj = (a & b) ^ (a & c) ^ (b & c);
    const temp2 = (s0 + maj) | 0;

    h = g;
    g = f;
    f = e;
    e = (d + temp1) | 0;
    d = c;
    c = b;
    b = a;
    a = (temp1 + temp2) | 0;
  }

  state[0] = (state[0]! + a) | 0;
  state[1] = (state[1]! + b) | 0;
  state[2] = (state[2]! + c) | 0;
  state[3] = (state[3]! + d) | 0;
  state[4] = (state[4]! + e) | 0;
  state[5] = (state[5]! + f) | 0;
  state[6] = (state[6]! + g) | 0;
  state[7] = (state[7]! + h) | 0;
}

function bytesToWordsBigEndian(bytes: Uint8Array, offset: number, outWords: Int32Array): void {
  for (let i = 0; i < 16; i += 1) {
    const idx = offset + i * 4;
    outWords[i] =
      ((bytes[idx]! << 24) |
        (bytes[idx + 1]! << 16) |
        (bytes[idx + 2]! << 8) |
        bytes[idx + 3]!) |
      0;
  }
}

function wordsToBytesBigEndian(words: Int32Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(32);
  for (let i = 0; i < 8; i += 1) {
    const word = words[i]!;
    const base = i * 4;
    out[base] = (word >>> 24) & 0xff;
    out[base + 1] = (word >>> 16) & 0xff;
    out[base + 2] = (word >>> 8) & 0xff;
    out[base + 3] = word & 0xff;
  }
  return out;
}

export function sha256Fallback(data: Uint8Array): Uint8Array<ArrayBuffer> {
  const bitLen = data.byteLength * 8;
  const totalLen = Math.ceil((data.byteLength + 9) / 64) * 64;
  const padded = new Uint8Array(totalLen);
  padded.set(data, 0);
  padded[data.byteLength] = 0x80;

  const hiBits = Math.floor(bitLen / 0x100000000) >>> 0;
  const loBits = bitLen >>> 0;
  padded[totalLen - 8] = (hiBits >>> 24) & 0xff;
  padded[totalLen - 7] = (hiBits >>> 16) & 0xff;
  padded[totalLen - 6] = (hiBits >>> 8) & 0xff;
  padded[totalLen - 5] = hiBits & 0xff;
  padded[totalLen - 4] = (loBits >>> 24) & 0xff;
  padded[totalLen - 3] = (loBits >>> 16) & 0xff;
  padded[totalLen - 2] = (loBits >>> 8) & 0xff;
  padded[totalLen - 1] = loBits & 0xff;

  const state = new Int32Array(SHA256_IV);
  const blockWords = new Int32Array(16);
  const w = new Int32Array(64);

  for (let offset = 0; offset < totalLen; offset += 64) {
    bytesToWordsBigEndian(padded, offset, blockWords);
    sha256Compress(state, blockWords, w);
  }

  return wordsToBytesBigEndian(state);
}

export function pbkdf2Sha256Fallback(
  passcode: string,
  salt: Uint8Array,
  iterations: number,
): Uint8Array<ArrayBuffer> {
  const rawPass = new TextEncoder().encode(passcode);
  const keyBytes = rawPass.byteLength > 64 ? sha256Fallback(rawPass) : rawPass;

  const ipadBytes = new Uint8Array(64);
  const opadBytes = new Uint8Array(64);
  for (let i = 0; i < 64; i += 1) {
    const kb = keyBytes[i] ?? 0;
    ipadBytes[i] = kb ^ 0x36;
    opadBytes[i] = kb ^ 0x5c;
  }

  const ipadState = new Int32Array(SHA256_IV);
  const opadState = new Int32Array(SHA256_IV);
  const blockWords = new Int32Array(16);
  const w = new Int32Array(64);

  bytesToWordsBigEndian(ipadBytes, 0, blockWords);
  sha256Compress(ipadState, blockWords, w);

  bytesToWordsBigEndian(opadBytes, 0, blockWords);
  sha256Compress(opadState, blockWords, w);

  // Iteration 1: U_1 = HMAC-SHA256(P, salt || INT_32_BE(1))
  const u1InnerMsg = new Uint8Array(64 + salt.byteLength + 4);
  u1InnerMsg.set(ipadBytes, 0);
  u1InnerMsg.set(salt, 64);
  u1InnerMsg[64 + salt.byteLength + 3] = 1;
  const u1InnerDigest = sha256Fallback(u1InnerMsg);

  for (let i = 0; i < 8; i += 1) {
    const base = i * 4;
    blockWords[i] =
      ((u1InnerDigest[base]! << 24) |
        (u1InnerDigest[base + 1]! << 16) |
        (u1InnerDigest[base + 2]! << 8) |
        u1InnerDigest[base + 3]!) |
      0;
  }
  blockWords[8] = 0x80000000 | 0;
  for (let i = 9; i < 15; i += 1) {
    blockWords[i] = 0;
  }
  blockWords[15] = (64 + 32) * 8;

  const uState = new Int32Array(opadState);
  sha256Compress(uState, blockWords, w);

  const tState = new Int32Array(uState);
  const innerState = new Int32Array(8);

  // Iterations 2..iterations: zero-allocation single-block inner + outer SHA-256 compressions
  for (let iter = 2; iter <= iterations; iter += 1) {
    for (let j = 0; j < 8; j += 1) {
      blockWords[j] = uState[j]!;
      innerState[j] = ipadState[j]!;
    }
    sha256Compress(innerState, blockWords, w);

    for (let j = 0; j < 8; j += 1) {
      blockWords[j] = innerState[j]!;
      uState[j] = opadState[j]!;
    }
    sha256Compress(uState, blockWords, w);

    for (let j = 0; j < 8; j += 1) {
      tState[j] = tState[j]! ^ uState[j]!;
    }
  }

  const derivedKey = wordsToBytesBigEndian(tState);
  ipadBytes.fill(0);
  opadBytes.fill(0);
  ipadState.fill(0);
  opadState.fill(0);
  uState.fill(0);
  tState.fill(0);
  innerState.fill(0);
  blockWords.fill(0);
  w.fill(0);

  return derivedKey;
}

function expandAes256Key(key: Uint8Array): Uint8Array {
  const rk = new Uint8Array(240);
  rk.set(key, 0);
  let rcon = 1;

  for (let offset = 32; offset < 240; offset += 4) {
    const wordIdx = offset >>> 2;
    let t0 = rk[offset - 4]!;
    let t1 = rk[offset - 3]!;
    let t2 = rk[offset - 2]!;
    let t3 = rk[offset - 1]!;

    if ((wordIdx & 7) === 0) {
      const tmp = t0;
      t0 = AES_SBOX[t1]! ^ rcon;
      t1 = AES_SBOX[t2]!;
      t2 = AES_SBOX[t3]!;
      t3 = AES_SBOX[tmp]!;
      rcon = ((rcon << 1) ^ (rcon & 0x80 ? 0x1b : 0)) & 0xff;
    } else if ((wordIdx & 7) === 4) {
      t0 = AES_SBOX[t0]!;
      t1 = AES_SBOX[t1]!;
      t2 = AES_SBOX[t2]!;
      t3 = AES_SBOX[t3]!;
    }

    rk[offset] = rk[offset - 32]! ^ t0;
    rk[offset + 1] = rk[offset - 31]! ^ t1;
    rk[offset + 2] = rk[offset - 30]! ^ t2;
    rk[offset + 3] = rk[offset - 29]! ^ t3;
  }

  return rk;
}

function xtime(x: number): number {
  return ((x << 1) ^ (x & 0x80 ? 0x1b : 0)) & 0xff;
}

function aes256EncryptBlock(
  rk: Uint8Array,
  input: Uint8Array,
  output: Uint8Array,
  stateScratch: Uint8Array,
  shiftedScratch: Uint8Array,
): void {
  for (let i = 0; i < 16; i += 1) {
    stateScratch[i] = input[i]! ^ rk[i]!;
  }

  for (let round = 1; round <= 13; round += 1) {
    shiftedScratch[0] = AES_SBOX[stateScratch[0]!]!;
    shiftedScratch[4] = AES_SBOX[stateScratch[4]!]!;
    shiftedScratch[8] = AES_SBOX[stateScratch[8]!]!;
    shiftedScratch[12] = AES_SBOX[stateScratch[12]!]!;

    shiftedScratch[1] = AES_SBOX[stateScratch[5]!]!;
    shiftedScratch[5] = AES_SBOX[stateScratch[9]!]!;
    shiftedScratch[9] = AES_SBOX[stateScratch[13]!]!;
    shiftedScratch[13] = AES_SBOX[stateScratch[1]!]!;

    shiftedScratch[2] = AES_SBOX[stateScratch[10]!]!;
    shiftedScratch[6] = AES_SBOX[stateScratch[14]!]!;
    shiftedScratch[10] = AES_SBOX[stateScratch[2]!]!;
    shiftedScratch[14] = AES_SBOX[stateScratch[6]!]!;

    shiftedScratch[3] = AES_SBOX[stateScratch[15]!]!;
    shiftedScratch[7] = AES_SBOX[stateScratch[3]!]!;
    shiftedScratch[11] = AES_SBOX[stateScratch[7]!]!;
    shiftedScratch[15] = AES_SBOX[stateScratch[11]!]!;

    const rkBase = round * 16;
    for (let col = 0; col < 16; col += 4) {
      const a0 = shiftedScratch[col]!;
      const a1 = shiftedScratch[col + 1]!;
      const a2 = shiftedScratch[col + 2]!;
      const a3 = shiftedScratch[col + 3]!;
      const allXor = a0 ^ a1 ^ a2 ^ a3;

      stateScratch[col] = a0 ^ allXor ^ xtime(a0 ^ a1) ^ rk[rkBase + col]!;
      stateScratch[col + 1] = a1 ^ allXor ^ xtime(a1 ^ a2) ^ rk[rkBase + col + 1]!;
      stateScratch[col + 2] = a2 ^ allXor ^ xtime(a2 ^ a3) ^ rk[rkBase + col + 2]!;
      stateScratch[col + 3] = a3 ^ allXor ^ xtime(a3 ^ a0) ^ rk[rkBase + col + 3]!;
    }
  }

  output[0] = AES_SBOX[stateScratch[0]!]! ^ rk[224]!;
  output[1] = AES_SBOX[stateScratch[5]!]! ^ rk[225]!;
  output[2] = AES_SBOX[stateScratch[10]!]! ^ rk[226]!;
  output[3] = AES_SBOX[stateScratch[15]!]! ^ rk[227]!;
  output[4] = AES_SBOX[stateScratch[4]!]! ^ rk[228]!;
  output[5] = AES_SBOX[stateScratch[9]!]! ^ rk[229]!;
  output[6] = AES_SBOX[stateScratch[14]!]! ^ rk[230]!;
  output[7] = AES_SBOX[stateScratch[3]!]! ^ rk[231]!;
  output[8] = AES_SBOX[stateScratch[8]!]! ^ rk[232]!;
  output[9] = AES_SBOX[stateScratch[13]!]! ^ rk[233]!;
  output[10] = AES_SBOX[stateScratch[2]!]! ^ rk[234]!;
  output[11] = AES_SBOX[stateScratch[7]!]! ^ rk[235]!;
  output[12] = AES_SBOX[stateScratch[12]!]! ^ rk[236]!;
  output[13] = AES_SBOX[stateScratch[1]!]! ^ rk[237]!;
  output[14] = AES_SBOX[stateScratch[6]!]! ^ rk[238]!;
  output[15] = AES_SBOX[stateScratch[11]!]! ^ rk[239]!;
}

function ghashMultiplyBlock(
  yWords: Uint32Array,
  block16: Uint8Array,
  h0: number,
  h1: number,
  h2: number,
  h3: number,
): void {
  const x0 =
    (yWords[0]! ^
      ((block16[0]! << 24) | (block16[1]! << 16) | (block16[2]! << 8) | block16[3]!)) >>>
    0;
  const x1 =
    (yWords[1]! ^
      ((block16[4]! << 24) | (block16[5]! << 16) | (block16[6]! << 8) | block16[7]!)) >>>
    0;
  const x2 =
    (yWords[2]! ^
      ((block16[8]! << 24) | (block16[9]! << 16) | (block16[10]! << 8) | block16[11]!)) >>>
    0;
  const x3 =
    (yWords[3]! ^
      ((block16[12]! << 24) | (block16[13]! << 16) | (block16[14]! << 8) | block16[15]!)) >>>
    0;

  let z0 = 0;
  let z1 = 0;
  let z2 = 0;
  let z3 = 0;
  let v0 = h0;
  let v1 = h1;
  let v2 = h2;
  let v3 = h3;

  const words = [x0, x1, x2, x3] as const;
  for (let wIdx = 0; wIdx < 4; wIdx += 1) {
    const word = words[wIdx]!;
    for (let bit = 31; bit >= 0; bit -= 1) {
      if ((word >>> bit) & 1) {
        z0 = (z0 ^ v0) >>> 0;
        z1 = (z1 ^ v1) >>> 0;
        z2 = (z2 ^ v2) >>> 0;
        z3 = (z3 ^ v3) >>> 0;
      }
      const lsb = v3 & 1;
      v3 = ((v3 >>> 1) | ((v2 & 1) << 31)) >>> 0;
      v2 = ((v2 >>> 1) | ((v1 & 1) << 31)) >>> 0;
      v1 = ((v1 >>> 1) | ((v0 & 1) << 31)) >>> 0;
      v0 = ((v0 >>> 1) ^ (lsb ? 0xe1000000 : 0)) >>> 0;
    }
  }

  yWords[0] = z0;
  yWords[1] = z1;
  yWords[2] = z2;
  yWords[3] = z3;
}

export function aes256GcmDecryptFallback(
  key32: Uint8Array,
  iv12: Uint8Array,
  ciphertextWithTag: Uint8Array,
): ArrayBuffer | null {
  if (key32.byteLength !== 32 || iv12.byteLength !== 12 || ciphertextWithTag.byteLength < 16) {
    return null;
  }

  const rk = expandAes256Key(key32);
  const stateScratch = new Uint8Array(16);
  const shiftedScratch = new Uint8Array(16);

  try {
    const zeroBlock = new Uint8Array(16);
    const hBytes = new Uint8Array(16);
    aes256EncryptBlock(rk, zeroBlock, hBytes, stateScratch, shiftedScratch);

    const h0 = ((hBytes[0]! << 24) | (hBytes[1]! << 16) | (hBytes[2]! << 8) | hBytes[3]!) >>> 0;
    const h1 = ((hBytes[4]! << 24) | (hBytes[5]! << 16) | (hBytes[6]! << 8) | hBytes[7]!) >>> 0;
    const h2 = ((hBytes[8]! << 24) | (hBytes[9]! << 16) | (hBytes[10]! << 8) | hBytes[11]!) >>> 0;
    const h3 =
      ((hBytes[12]! << 24) | (hBytes[13]! << 16) | (hBytes[14]! << 8) | hBytes[15]!) >>> 0;

    const j0 = new Uint8Array(16);
    j0.set(iv12, 0);
    j0[15] = 1;
    const ekJ0 = new Uint8Array(16);
    aes256EncryptBlock(rk, j0, ekJ0, stateScratch, shiftedScratch);

    const ctLen = ciphertextWithTag.byteLength - 16;
    const tag = ciphertextWithTag.subarray(ctLen);
    const yWords = new Uint32Array(4);
    const ghashChunk = new Uint8Array(16);

    for (let offset = 0; offset < ctLen; offset += 16) {
      const rem = ctLen - offset;
      if (rem >= 16) {
        ghashMultiplyBlock(
          yWords,
          ciphertextWithTag.subarray(offset, offset + 16),
          h0,
          h1,
          h2,
          h3,
        );
      } else {
        ghashChunk.fill(0);
        ghashChunk.set(ciphertextWithTag.subarray(offset, offset + rem), 0);
        ghashMultiplyBlock(yWords, ghashChunk, h0, h1, h2, h3);
      }
    }

    // Length block: 64-bit AAD length (0) || 64-bit ciphertext bit length
    ghashChunk.fill(0);
    const ctBitLen = ctLen * 8;
    const hiBits = Math.floor(ctBitLen / 0x100000000) >>> 0;
    const loBits = ctBitLen >>> 0;
    ghashChunk[8] = (hiBits >>> 24) & 0xff;
    ghashChunk[9] = (hiBits >>> 16) & 0xff;
    ghashChunk[10] = (hiBits >>> 8) & 0xff;
    ghashChunk[11] = hiBits & 0xff;
    ghashChunk[12] = (loBits >>> 24) & 0xff;
    ghashChunk[13] = (loBits >>> 16) & 0xff;
    ghashChunk[14] = (loBits >>> 8) & 0xff;
    ghashChunk[15] = loBits & 0xff;
    ghashMultiplyBlock(yWords, ghashChunk, h0, h1, h2, h3);

    const expectedTag = new Uint8Array(16);
    for (let wIdx = 0; wIdx < 4; wIdx += 1) {
      const word = yWords[wIdx]!;
      const base = wIdx * 4;
      expectedTag[base] = ((word >>> 24) & 0xff) ^ ekJ0[base]!;
      expectedTag[base + 1] = ((word >>> 16) & 0xff) ^ ekJ0[base + 1]!;
      expectedTag[base + 2] = ((word >>> 8) & 0xff) ^ ekJ0[base + 2]!;
      expectedTag[base + 3] = (word & 0xff) ^ ekJ0[base + 3]!;
    }

    let diff = 0;
    for (let i = 0; i < 16; i += 1) {
      diff |= expectedTag[i]! ^ tag[i]!;
    }
    if (diff !== 0) {
      return null;
    }

    // Authenticated! Now CTR-decrypt starting at inc32(J0) = counter 2
    const plaintext = new Uint8Array(ctLen);
    const counterBlock = new Uint8Array(16);
    counterBlock.set(iv12, 0);
    const keystreamBlock = new Uint8Array(16);

    for (let offset = 0; offset < ctLen; offset += 16) {
      const counter = (2 + (offset >>> 4)) >>> 0;
      counterBlock[12] = (counter >>> 24) & 0xff;
      counterBlock[13] = (counter >>> 16) & 0xff;
      counterBlock[14] = (counter >>> 8) & 0xff;
      counterBlock[15] = counter & 0xff;

      aes256EncryptBlock(rk, counterBlock, keystreamBlock, stateScratch, shiftedScratch);
      const blockLen = Math.min(16, ctLen - offset);
      for (let i = 0; i < blockLen; i += 1) {
        plaintext[offset + i] = ciphertextWithTag[offset + i]! ^ keystreamBlock[i]!;
      }
    }

    keystreamBlock.fill(0);
    counterBlock.fill(0);
    return plaintext.buffer;
  } finally {
    rk.fill(0);
    stateScratch.fill(0);
    shiftedScratch.fill(0);
  }
}
