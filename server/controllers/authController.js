const User = require("../models/User");
const StockItem = require("../models/StockItem");
const Worker = require("../models/Worker");
const Template = require("../models/Template");
const ProductionRun = require("../models/ProductionRun");
const Sale = require("../models/Sale");
const Purchase = require("../models/Purchase");
const Expense = require("../models/Expense");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const https = require("https");

const JWT_SECRET = process.env.JWT_SECRET;

const verifyGoogleToken = (idToken) => {
  return new Promise((resolve, reject) => {
    https
      .get(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`,
        (response) => {
          let data = "";
          response.on("data", (chunk) => {
            data += chunk;
          });
          response.on("end", () => {
            try {
              const parsed = JSON.parse(data);
              if (parsed.error) {
                reject(
                  new Error(parsed.error_description || "Invalid Google token"),
                );
              } else {
                resolve(parsed);
              }
            } catch (e) {
              reject(new Error("Failed to parse token verification response"));
            }
          });
        },
      )
      .on("error", (err) => {
        reject(err);
      });
  });
};

const runFirstUserMigration = async (userId) => {
  await Promise.all([
    StockItem.updateMany({ userId: { $exists: false } }, { $set: { userId } }),
    Worker.updateMany({ userId: { $exists: false } }, { $set: { userId } }),
    Template.updateMany({ userId: { $exists: false } }, { $set: { userId } }),
    ProductionRun.updateMany(
      { userId: { $exists: false } },
      { $set: { userId } },
    ),
    Sale.updateMany({ userId: { $exists: false } }, { $set: { userId } }),
    Purchase.updateMany({ userId: { $exists: false } }, { $set: { userId } }),
    Expense.updateMany({ userId: { $exists: false } }, { $set: { userId } }),
  ]);
};

module.exports = {
  register: async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res
          .status(400)
          .json({ error: "Username and password are required." });
      }

      const existingUser = await User.findOne({ username: username.trim() });
      if (existingUser) {
        return res.status(400).json({ error: "Username is already taken." });
      }

      const userCount = await User.countDocuments({});

      let hashedPassword;
      try {
        hashedPassword = await bcrypt.hash(password, 10);
      } catch (bcryptErr) {
        console.error("Bcrypt hash error:", bcryptErr);
        return res
          .status(500)
          .json({ error: `Bcrypt hashing failed: ${bcryptErr.message}` });
      }

      const user = new User({
        username: username.trim(),
        password: hashedPassword,
      });

      await user.save();

      // If this is the very first user, claim legacy ownerless records
      if (userCount === 0) {
        await runFirstUserMigration(user._id);
      }

      const token = jwt.sign(
        { id: user._id, username: user.username },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      res.status(201).json({
        token,
        user: {
          id: user._id,
          username: user.username,
        },
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  login: async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res
          .status(400)
          .json({ error: "Username and password are required." });
      }

      const user = await User.findOne({ username: username.trim() });
      if (!user) {
        return res.status(400).json({ error: "Invalid username or password." });
      }

      console.log(
        `[Auth Debug] Login attempt for username: "${username.trim()}"`,
      );
      console.log(
        `[Auth Debug] Found user: "${user.username}", hasPassword: ${!!user.password}, typeOfPassword: ${typeof user.password}`,
      );

      if (!user.password) {
        return res
          .status(400)
          .json({
            error:
              "This account was registered using Google Sign-In. Please sign in with Google.",
          });
      }

      let isMatch;
      try {
        isMatch = await bcrypt.compare(password, user.password);
      } catch (bcryptErr) {
        console.error("Bcrypt compare error:", bcryptErr);
        return res
          .status(500)
          .json({ error: `Bcrypt comparison failed: ${bcryptErr.message}` });
      }

      if (!isMatch) {
        return res.status(400).json({ error: "Invalid username or password." });
      }

      const token = jwt.sign(
        { id: user._id, username: user.username },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      res.json({
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
        },
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  googleAuth: async (req, res) => {
    try {
      const { credential } = req.body;
      if (!credential) {
        return res
          .status(400)
          .json({ error: "Google credential token is required." });
      }

      // Verify Google ID Token
      const payload = await verifyGoogleToken(credential);
      const { sub: googleId, email, name, picture } = payload;

      if (!email) {
        return res
          .status(400)
          .json({ error: "Google account must have an email address." });
      }

      // Find or create User
      let user = await User.findOne({
        $or: [{ googleId }, { email: email.toLowerCase() }],
      });
      const userCount = await User.countDocuments({});

      if (!user) {
        // Enforce unique username
        let baseUsername = name || email.split("@")[0];
        let finalUsername = baseUsername;
        let count = 1;
        while (await User.findOne({ username: finalUsername })) {
          finalUsername = `${baseUsername}${count++}`;
        }

        user = new User({
          username: finalUsername,
          email: email.toLowerCase(),
          googleId,
          avatar: picture,
        });
        await user.save();

        // If this is the very first user, claim legacy ownerless records
        if (userCount === 0) {
          await runFirstUserMigration(user._id);
        }
      } else {
        // Update Google profile details if they changed
        let profileChanged = false;
        if (!user.googleId) {
          user.googleId = googleId;
          profileChanged = true;
        }
        if (picture && user.avatar !== picture) {
          user.avatar = picture;
          profileChanged = true;
        }
        if (profileChanged) {
          await user.save();
        }
      }

      // Sign a local JWT for session management
      const token = jwt.sign(
        { id: user._id, username: user.username },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      res.status(200).json({
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
        },
      });
    } catch (err) {
      res
        .status(401)
        .json({ error: err.message || "Google Authentication failed" });
    }
  },

  me: async (req, res) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: "User not found" });
      res.json({
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
