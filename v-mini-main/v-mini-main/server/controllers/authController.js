const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { createValidationError } = require("../middleware/validationMiddleware");

const shapeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email
});

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw createValidationError("A user with this email already exists.");
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password
  });

  res.status(201).json({
    success: true,
    message: "Signup successful. You can now log in.",
    warning: res.locals.userWarning || null,
    user: shapeUser(user)
  });
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail });

  if (!user || user.password !== password) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  res.json({
    success: true,
    message: "Login successful. Redirecting to dashboard.",
    warning: res.locals.userWarning || null,
    user: shapeUser(user)
  });
});

module.exports = { loginUser, registerUser };
