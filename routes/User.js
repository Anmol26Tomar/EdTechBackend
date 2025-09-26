// Import the required modules
const express = require("express");
const router = express.Router();

// Import the required controllers and middleware functions
const {
  login,
  signUp,
  sendotp,
  changePassword,
} = require("../controllers/Auth");
const {
  resetPasswordToken,
  resetPassword,
} = require("../controllers/ResetPassword");

const { auth } = require("../middlewares/auth");

// Routes for Login, Signup, and Authentication

// ********************************************************************************************************
//                                      Authentication routes
// ********************************************************************************************************

// Route for user login
router.post("/login", login);

// Route for user signup
router.post("/signup", signUp);

// Route for sending OTP to the user's email
router.post("/sendotp", sendotp);

// Route for Changing the password
router.post("/changepassword", auth, changePassword);

// ********************************************************************************************************
//                                      Reset Password
// ********************************************************************************************************

// Route for generating a reset password token
router.post("/reset-password-token", resetPasswordToken);

// Route for resetting user's password after verification
router.post("/reset-password", resetPassword);

// Export the router for use in the main application
module.exports = router;

/* 
BASE_AUTH=> http://localhost:4000/api/v1/auth
PROFILE_AUTH=> http://localhost:4000/api/v1/profile
BASE_COURSE=> http://localhost:4000/api/v1/auth
BASE_PAYMENT=> http://localhost:4000/api/v1/auth
*/
/* 
{ 
"firstName":"Anmol",
"lastName":"Tom",
"password":"123anmol123",
"confirmPassword":"123anmol123",
"email":"anmoltomarsignup@gmail.com",
"accountType":"Admin",
"otp":"736759"
}
 */
