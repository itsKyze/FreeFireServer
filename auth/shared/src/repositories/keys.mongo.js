'use strict';

// MongoDB implementation of the keys repository — twin of keys.pg.js.
// Keys are single-use access codes generated after a Discord login and consumed
// during registration.

function createKeysRepoMongo(db) {
  const collection = db.collection('keys');

  async function findByKey(key) {
    return collection.findOne({ key }, { projection: { _id: 0 } });
  }

  async function consume(key, usedByOpenId, { now = new Date() } = {}) {
    const result = await collection.findOneAndUpdate(
      { key, status: 'unused' },
      { $set: { status: 'used', used_by_open_id: usedByOpenId, used_at: now } },
      { returnDocument: 'after', projection: { _id: 0 } }
    );
    return result && result.value ? result.value : null;
  }

  async function insertKey(doc) {
    const d = { status: 'unused', used_by_open_id: null, used_at: null, ...doc };
    await collection.insertOne(d);
    return d;
  }

  async function listAll(limit = 1000) {
    return collection.find({}).sort({ created_at: -1 }).limit(limit).toArray();
  }

  async function deleteKey(key) {
    await collection.deleteOne({ key });
  }

  return { findByKey, consume, insertKey, listAll, deleteKey };
}

module.exports = { createKeysRepoMongo };
