require("dotenv").config();
require("./config/passportConfig");
const jwt = require("jsonwebtoken");
const verifyToken = require("./middleware/auth");
const bcrypt = require("bcrypt");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const User = require("./models/User");
const nodemailer = require("nodemailer");
const { forgotPasswordLimiter } = require("./middleware/rateLimit");
const session = require("express-session");
const passport = require("passport");

const app = express();
const PORT = 5000;

app.use(
  session({
    secret: "secretkey",
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());
app.use(passport.session());


const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;

mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch((err) => console.error("❌ MongoDB connection error:", err));

app.use(cors());
app.use(express.json());

// Email setup
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER, // your Gmail
        pass: process.env.EMAIL_PASS, // your App Password
    },
});

// Send verification email
const sendVerificationEmail = async (email, token) => {
  const link = `http://localhost:5173/verify-email?token=${token}`;

    await transporter.sendMail({
        from: `"My App" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Verify Your Email",
        html: `
      <h2>Email Verification</h2>
      <p>Click the link below to verify your email:</p>
      <a href="${link}">${link}</a>
      <p>This link will expire in 15 minutes.</p>
    `,
    });
};

// Protected Route
app.get("/api/dashboard", verifyToken, (req, res) => {
    res.json({
        message: "Welcome to your dashboard!",
        user: req.user, // includes email, id from token
    });
});


// Register Route
app.post("/api/register", async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            verified: false // 🔥 Force it to be false
        });

        await newUser.save();

        // 🔐 Generate verification token
        const verifyToken = jwt.sign({ email }, JWT_SECRET, { expiresIn: "15m" });

        // 📧 Send verification email
        await sendVerificationEmail(email, verifyToken);

        res.status(201).json({
            message: "User registered! Please check your email to verify your account.",
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Verify-email Route
app.get("/api/verify-email", async (req, res) => {
    const { token } = req.query;

    if (!token) return res.status(400).send("Missing token");

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findOne({ email: decoded.email });

        if (!user) return res.status(404).send("User not found");

        if (user.verified) return res.status(400).send("User already verified");

        user.verified = true;
        await user.save();

        res.send("✅ Email verified successfully. You can now log in.");
    } catch (err) {
        console.error(err);
        res.status(400).send("❌ Invalid or expired token");
    }
});


// Login Route
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 2. 🔒 Check if user is verified
    if (!user.verified) {
      return res.status(403).json({ message: "Please verify your email first" });
    }

    // 3. ✅ Check if password is correct
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 4. 🪪 Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({ message: "Login successful", token });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Forgot Password Route
app.post("/api/forgot-password", forgotPasswordLimiter, async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email is required" });

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: "15m" });

    const resetLink = `http://localhost:5173/reset-password?token=${token}`;

    await transporter.sendMail({
      from: `"My App" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Reset Your Password",
      html: `
        <h2>Password Reset</h2>
        <p>Click below to reset your password:</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>This link expires in 15 minutes.</p>
      `,
    });

    res.json({ message: "Password reset link sent to your email." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Reset Password Route
app.post("/api/reset-password", async (req, res) => {
  const { token, password } = req.body;

  if (!token || !password) {
    return res.status(400).json({ message: "Missing token or password" });
  }

  try {
  const decoded = jwt.verify(token, JWT_SECRET);
  const user = await User.findOne({ email: decoded.email });
  if (!user) return res.status(404).json({ message: "User not found" });

  const hashedPassword = await bcrypt.hash(password, 10);
  user.password = hashedPassword;
  await user.save();

  res.json({ message: "Password reset successful. You can now log in." });
} catch (err) {
  console.error("Reset token error:", err);
  if (err.name === "TokenExpiredError") {
    return res.status(400).json({ message: "Reset link has expired. Please request a new one." });
  }
  res.status(400).json({ message: "Invalid or expired token" });
}

});


//Resend-verification Route
app.post("/api/resend-verification", async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.verified) {
      return res.status(400).json({ message: "User already verified" });
    }

    const verifyToken = jwt.sign({ email }, JWT_SECRET, { expiresIn: "15m" });
    await sendVerificationEmail(email, verifyToken);

    res.json({ message: "Verification email resent!" });
  } catch (err) {
    console.error("Resend error:", err);
    res.status(500).json({ message: "Failed to resend verification email" });
  }
});

// Start OAuth flow
app.get("/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Google callback
app.get("/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/" }),
  (req, res) => {
    // Generate JWT and redirect with token
    const token = jwt.sign(
      { id: req.user._id, email: req.user.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.redirect(`http://localhost:5173/google-success?token=${token}`);
  }
);


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
