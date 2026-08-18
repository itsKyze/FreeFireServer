'use strict';

// keys repository — backend dispatcher (see guests.js for the pattern).
const { createKeysRepoMongo } = require('./keys.mongo');
const { createKeysRepoPg } = require('./keys.pg');

function createKeysRepo(handle) {
  if (handle && handle.backend === 'pg') return createKeysRepoPg(handle);
  const db = handle && handle.backend ? handle.db : handle;
  return createKeysRepoMongo(db);
}

module.exports = { createKeysRepo };
