const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String }, // Optional, only for traditional auth
    email: { type: String, unique: true, sparse: true, trim: true }, // Optional, for Google OAuth
    googleId: { type: String, unique: true, sparse: true },
    avatar: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
