const OTP = require("../models/OTP");
const User = require("../models/User");

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const otpGenerator = require("otp-generator");

require("dotenv").config();

//send OTP
exports.sendotp = async (req, res) => {
  try {
    const { email } = req.body;
    //Checking if user already exists
    const checkUserPresent = await User.findOne({ email });
    //Returning response since user already exist
    if (checkUserPresent) {
      return res.status(401).json({
        success: false,
        message: "User already exists in the database.",
      });
    }
    //OTP Generation
    var otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });
    console.log("OTP GENERATED => ", otp);
    //Checking uniqueness of OTP
    const result = await OTP.findOne({ otp: otp });
    while (result) {
      otp = otpGenerator.generate(6, {
        upperCaseAlphabets: false,
        lowerCaseAlphabets: false,
        specialChars: false,
      });
      result = await OTP.findOne({ otp: otp });
    }
    const otpPayload = { email, otp };
    //Creating an entry in the database, for OTP
    const otpBody = await OTP.create(otpPayload);
    console.log(otpBody);
    //Returning response
    res.status(200).json({
      success: true,
      message: "OTP sent succesfully.",
      otp,
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      success: false,
      message: "Could not send OTP.",
    });
  }
};

//signUp
exports.signUp = async (req, res) => {
  try {
    //Fetching data from request body
    const {
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      accountType,
      contactNumber,
      otp,
    } = req.body;

    //Validating the data
    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !confirmPassword ||
      !otp
    ) {
      return res.status(403).json({
        success: false,
        message: "All fields are required.",
      });
    }

    //Matching the password
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Match the two passwords.",
      });
    }

    //Checking if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists. Try logging in.",
      });
    }

    //Finding most recent OTP (in case multiple OTPs were sent)
    const recentOtp = await OTP.find({ email })
      .sort({ createdAt: -1 })
      .limit(1); //IMPORTANT STEP. TAKE NOTE
    console.log(recentOtp);

    //Validate OTP
    if (recentOtp.length === 0) {
      //OTP not found
      res.status(400).json({
        success: false,
        message: "Couldn't find OTP.",
      });
    } else if (otp !== recentOtp.otp) {
      res.status(400).json({
        success: false,
        message: "OTP mismatch.",
      });
    }

    //Hashing the password
    const hashedPassword = await bcrypt.hash(password, 10);

    //Creating entry in the database
    const profileDetails = await Profile.create({
      gender: null,
      dateOfBirth: null,
      about: null,
      contactNumber: null,
    });

    const user = await User.create({
      firstName,
      lastName,
      email,
      contactNumber,
      password: hashedPassword,
      accountType,
      additionalDetails: profileDetails._id,
      image: `https://api.dicebear.com/5.x/initials/svg?seed=${firstName} ${lastName}`,
    });

    //Returning response
    return res.status(200).json({
      success: false,
      message: "User signed up successfully",
      user,
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      success: false,
      message: "Some error occurred while signing up user.",
    });
  }
};

//Login
exports.login = async (req, res) => {
  try {
    //Fetching data from request body
    const { email, password } = req.body;

    //Validating fetched data
    if (!email || !password) {
      return res.status(403).json({
        success: false,
        message: "Missing email or password.",
      });
    }

    //Checking user exists or not
    const user = User.findOne({ email }).populate("additionalDetails");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User does not exist. Try signing up first.",
      });
    }

    //JWT generation after password matching
    if (await bcrypt.compare(password, user.password)) {
      const payload = {
        email: user.email,
        id: user._id,
        accountType: user.accountType,
      };
      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: "2h",
      });
      user.token = token;
      user.password = undefined;

      //Cookie creation
      const options = {
        expires: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        httpOnly: true,
      };
      res.cookie("token", token, options).status(200).json({
        success: true,
        message: "Logged-in successfully.",
        token,
        user,
      });
    } else {
      return res.status(401).json({
        success: false,
        message: "Incorrect password.",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Couldn't log-in user.",
    });
  }
};

//changePassword
exports.changePassword = async (req, res) => {
  //Fetching data from req body
  //Getting oldPassword, newPassword, confirmNewPassword
  //Validation
  //Updating password in database
  //Sending mail
  //Returning response
};
