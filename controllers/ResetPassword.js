const User = require("../models/User");
const bcrypt = require("bcrypt");
const mailSender = require("../utils/mailSender");

//resetPasswordToken
exports.resetPasswordToken = async (req, res) => {
  try {
    //Fetch email from request body
    const { email } = req.body;
    //Validate email & check for registered user
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Empty field.",
      });
    }
    const user = User.findOne({ email: email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not regsitered. Please try signing up.",
      });
    }
    //Generating token
    const token = crypto.randomUUID();
    //Update user by adding token and expiration time
    const updatedDetails = await User.findOneAndUpdate(
      { email: email },
      {
        token: token,
        resetPasswordExpires: Date.now() + 5 * 60 * 1000,
      },
      { new: true }
    );
    //Create URL
    const url = `http://localhost:3000/update-password/${token}`;
    //Send mail containing link
    await mailSender(
      email,
      "Password Reset Link",
      `Password Reset Link: ${url}`
    );
    //Return response
    return res.status(200).json({
      success: true,
      message: "Password reset link sent on registered E-mail.",
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      success: false,
      message: "Couldn't send password reset E-mail.",
    });
  }
};

//resetPassword
exports.resetPassword = async (req, res) => {
  try {
    //Fetching the data
    const { password, confirmPassword, token } = req.body;
    //Validation
    if (password !== confirmPassword) {
      return res.status(500).json({
        success: false,
        message: "Match the password.",
      });
    }
    //Get user details
    const userDetails = await User.findOne({ token: token });
    //Incase no entry, invalid token
    if (!userDetails) {
      return res.json(401).json({
        success: false,
        message: "Can't find user due to invalid token.",
      });
    }
    //Checking for expiry time of the token
    if (userDetails.resetPasswordExpires < Date.now()) {
      return res.status(501).json({
        success: false,
        message: "Expired token.",
      });
    }
    //Hashing the password
    const hashedPassword = await bcrypt.hash(password, 10);
    //Update the password
    await User.findOneAndUpdate(
      { token: token },
      { password: hashedPassword },
      { new: true }
    );
    //Returning the response
    return res.status(200).json({
      success: true,
      message: "Password reset succesfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Couldn't reset password.",
    });
  }
};
