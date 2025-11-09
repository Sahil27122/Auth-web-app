const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  verified: {
    type: Boolean,
    default: false, // ✅ THIS MUST BE SET
  },
});

module.exports = mongoose.model("User", userSchema);
