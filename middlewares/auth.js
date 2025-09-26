const jwt = require("jsonwebtoken");
const User = require("../models/User");
require("dotenv").config();

//auth
exports.auth = async (req, res, next) => {
  try {
    //Extract token
    const token =
      req.cookies.token ||
      req.body.token ||
      req.header("Authorisation").replace("Bearer ", "");
    //Token is missing
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token is missing.",
      });
    }
    //Verifying the token
    try {
      const decode = jwt.verify(token, process.env.JWT_SECRET);
      console.log(decode);
      req.user = decode;
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Could not verify token.",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Authentication failed due to some error.",
    });
  }
  next();
};

//isStudent
exports.isStudent = async (req, res, next) => {
  try {
    if (req.user.accountType !== "Student") {
      return res.status(401).json({
        success: false,
        message: "Not a student. Can't allow access.",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Couldn't verify role of the user.",
    });
  }
  next();
};

//isInstructor
exports.isInstructor = async (req, res, next) => {
  try {
    if (req.user.accountType !== "Instructor") {
      return res.status(401).json({
        success: false,
        message: "Not an instructor. Can't allow access.",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Couldn't verify role of the user.",
    });
  }
  next();
};

//isAdmin
exports.isAdmin = async (req, res, next) => {
  try {
    if (req.user.accountType !== "Admin") {
      return res.status(401).json({
        success: false,
        message: "Not a admin. Can't allow access.",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Couldn't verify role of the user.",
    });
  }
  next();
};
