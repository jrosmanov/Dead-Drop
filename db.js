const { MongoClient } = require("mongodb");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;
let client;
let db;

async function connect() {
  if (db) return db;

  if (!mongoServer) {
    mongoServer = await MongoMemoryServer.create();
  }

  const uri = process.env.MONGODB_URI || mongoServer.getUri();
  client = new MongoClient(uri);
  await client.connect();
  db = client.db();
  return db;
}

async function close() {
  if (client) await client.close();
  if (mongoServer) await mongoServer.stop();
  client = null;
  db = null;
  mongoServer = null;
}

module.exports = {
  connect,
  close,
};
