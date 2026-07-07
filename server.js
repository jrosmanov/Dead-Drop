const { MongoMemoryServer } = require("mongodb-memory-server");
const { createClient } = require("redis");
const express = require("express");
const usersRouter = require("./routes/users");

require("dotenv").config();

let mongoServer;
let db;
/* let redisClient; */

async function startServers() {
  try {
    // Start MongoDB
    console.log("Starting MongoDB...");
    mongoServer = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongoServer.getUri();
    console.log("✓ MongoDB started:", process.env.MONGODB_URI);

    // Start Redis
   /*  console.log("Starting Redis...");
    redisClient = createClient({
      url: process.env.REDIS_URL || "redis://localhost:6379",
    });
    redisClient.on("error", (err) => console.error("Redis Error:", err));
    await redisClient.connect();
    console.log("✓ Redis started");
 */
    // Start Express app
    const app = express();
    app.use(express.json());
    app.use("/api", usersRouter);

    const port = process.env.PORT || 3000;
    app.listen(port, () => {
      console.log(`✓ Server listening on http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Error starting servers:", err);
    process.exit(1);
  }
}

startServers();

process.on("SIGINT", async () => {
  console.log("\nShutting down...");
  if (mongoServer) await mongoServer.stop();
  if (redisClient) await redisClient.quit();
  process.exit(0);
});
