const crypto = require('crypto');

const config = require('../../config/default');

// HTTP AES-128-CBC profiles (PKCS7, static key+IV). The keys are pre-shared:
// embedded in the client, never transmitted (see Revenger_AES_Analysis).
//
// Where each profile came from:
//   - 'live'     KEY et!xHSawR^%8J2S5 / IV TLRvxdrru3%PUqA6
//                The key this server has always run (same bytes as the TCP
//                profile; live 1.70.1 MajorLogin traffic decodes cleanly
//                through it or the raw fallback). PRIMARY: tried first, so
//                behavior for current traffic is bit-for-bit identical.
//   - 'ob40-http' KEY Yg&tc%DEuh6%Zc^8 / IV 6oyZDr22E3ychjM%
//                OB40 / client 1.93.1 HTTP profile from the project's AES
//                analysis (Revenger_AES_Analysis/AES_KEYS.txt). Closest known
//                profile for 1.94.1 traffic. FALLBACK (unverified live).
//   - 'legacy-170' KEY H*JiOpjzB^6JfLnJ / IV knVpV!&My7#q0MiH
//                1.70 http_aes.txt / old SPEC.md profile. FALLBACK.
//
// NOTE: the .cpp dump (1.94.1.cpp) carries NO key literals — CsDump omits
// string values and global-metadata.dat ships encrypted (bad magic) — so the
// 1.94.1 keys cannot be extracted statically from it. If 1.94.1 rotated the
// HTTP key again, add the new profile here (HEX below lets you compare).
const PROFILES = [
  {
    name: 'live',
    key: Buffer.from('et!xHSawR^%8J2S5', 'ascii'), // 6574217848536177525e25384a325335
    iv: Buffer.from('TLRvxdrru3%PUqA6', 'ascii') // 544c5276786472727533255055714136
  },
  {
    name: 'ob40-http',
    key: Buffer.from('Yg&tc%DEuh6%Zc^8', 'ascii'), // 5967267463254445756836255a635e38
    iv: Buffer.from('6oyZDr22E3ychjM%', 'ascii') // 366f795a4472323245337963686a4d25
  },
  {
    name: 'legacy-170',
    key: Buffer.from('H*JiOpjzB^6JfLnJ', 'ascii'), // 482a4a694f706a7a425e364a664c6e4a
    iv: Buffer.from('knVpV!&My7#q0MiH', 'ascii') // 6b6e56705621264d79372371304d6948
  }
];

const ALGORITHM = 'aes-128-cbc';
const KEY = PROFILES[0].key;
const IV = PROFILES[0].iv;

// 'raw' (default) -> body is raw ciphertext bytes; 'base64' -> body is base64 text.
const BODY_ENCODING = (config.protocol && config.protocol.bodyEncoding) || 'raw';

/**
 * AES-128-CBC encrypt a plaintext buffer with the PRIMARY profile. PKCS7 padding (node default).
 * @param {Buffer} buf plaintext
 * @returns {Buffer} ciphertext
 */
function encrypt(buf) {
  return encryptWith(PROFILES[0], buf);
}

function encryptWith(profile, buf) {
  const cipher = crypto.createCipheriv(ALGORITHM, profile.key, profile.iv);
  return Buffer.concat([cipher.update(buf), cipher.final()]);
}

/**
 * AES-128-CBC decrypt a ciphertext buffer with the PRIMARY profile. PKCS7 padding (node default).
 * @param {Buffer} buf ciphertext
 * @returns {Buffer} plaintext
 */
function decrypt(buf) {
  return decryptWith(PROFILES[0], buf);
}

function decryptWith(profile, buf) {
  const decipher = crypto.createDecipheriv(ALGORITHM, profile.key, profile.iv);
  return Buffer.concat([decipher.update(buf), decipher.final()]);
}

/**
 * Try every profile in order; return plaintext candidates that decrypted
 * (valid PKCS7). Callers validate by protobuf-decoding. The last entry is
 * always the undecrypted input (plaintext-client fallback, historical behavior).
 * @param {Buffer} buf ciphertext (or plaintext from an unencrypted client)
 * @returns {Array<{plain: Buffer, profile: string}>}
 */
function decryptChain(buf) {
  const out = [];
  for (const p of PROFILES) {
    try {
      out.push({ plain: decryptWith(p, buf), profile: p.name });
    } catch (e) { /* wrong key -> padding error -> next profile */ }
  }
  out.push({ plain: buf, profile: 'raw-fallback' });
  return out;
}

module.exports = {
  encrypt,
  decrypt,
  encryptWith,
  decryptWith,
  decryptChain,
  PROFILES,
  BODY_ENCODING,
  ALGORITHM,
  KEY,
  IV
};
