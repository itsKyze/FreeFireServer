'use strict';

const fs = require('fs');
const crypto = require('crypto');
const zlib = require('zlib');
const path = require('path');

const file = path.join(__dirname, '..', 'protocol', 'LoginDescRes_1.94.1.gz');
const gz = fs.readFileSync(file);
const plain = zlib.gunzipSync(gz);
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');

if (gz.length !== 98687) throw new Error(`unexpected gzip size: ${gz.length}`);
if (plain.length !== 438233) throw new Error(`unexpected protobuf size: ${plain.length}`);
if (gz.subarray(0, 3).toString('hex') !== '1f8b08') throw new Error('not gzip');

console.log(JSON.stringify({
  ok: true,
  gzip_bytes: gz.length,
  protobuf_bytes: plain.length,
  gzip_sha256: sha256(gz),
  protobuf_sha256: sha256(plain),
  magic: gz.subarray(0, 3).toString('hex')
}, null, 2));
