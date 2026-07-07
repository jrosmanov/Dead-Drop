const { MongoClient } = require("mongodb");

const uri =
  "mongodb+srv://crosmanov_db_user:wPCiGGuGEXYDQP4z@cluster0.i0b6z0r.mongodb.net/";
const client = new MongoClient(uri);

let db;

async function connect() {
  if (!db) {
    await client.connect();
    db = client.db();
  }
  return db;
}

module.exports = {
  connect,
};
