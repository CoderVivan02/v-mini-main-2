const express = require("express");
const { loginUser, registerUser } = require("../controllers/authController");
const {
  validateEmailField,
  validateRequiredFields
} = require("../middleware/validationMiddleware");

const router = express.Router();

router.post(
  "/register",
  validateRequiredFields(["name", "email", "password"]),
  validateEmailField("email"),
  registerUser
);

router.post(
  "/login",
  validateRequiredFields(["email", "password"]),
  validateEmailField("email"),
  loginUser
);

module.exports = router;
