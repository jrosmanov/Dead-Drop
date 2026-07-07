const router = require("express").Router();
const crypto = require("crypto");
const { connect } = require("../db");
// const { connect: connectRedis } = require("../redis");

router.post("/users", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email və parol tələb olunur." });
  }

  const hashedPassword = crypto
    .createHash("sha1")
    .update(password)
    .digest("hex");

  try {
    const db = await connect();
    const existingUser = await db.collection("users").findOne({ email });

    if (existingUser) {
      return res.status(409).json({ error: "Bu email artıq mövcuddur." });
    }

    const result = await db.collection("users").insertOne({
      email,
      password: hashedPassword,
      createdAt: new Date(),
    });

    res.status(201).json({
      id: result.insertedId.toString(),
      email,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xətası baş verdi." });
  }
});

router.get("/connect", async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Basic ")) {
    return res
      .status(401)
      .set("WWW-Authenticate", 'Basic realm="Restricted"')
      .json({ error: "Unauthorized" });
  }

  const token = authHeader.slice(6).trim();
  let decoded;

  try {
    decoded = Buffer.from(token, "base64").toString("utf8");
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const [email, password] = decoded.split(":");

  if (!email || !password) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const hashedPassword = crypto
    .createHash("sha1")
    .update(password)
    .digest("hex");

  try {
    const db = await connect();
    const user = await db
      .collection("users")
      .findOne({ email, password: hashedPassword });

    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const accessToken = crypto.randomUUID();
    // const redis = await connectRedis();
    // await redis.set(`auth_${accessToken}`, user._id.toString(), {
    //   EX: 24 * 60 * 60,
    // });

    res.status(200).json({ token: accessToken });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xətası baş verdi." });
  }
});

module.exports = router;
