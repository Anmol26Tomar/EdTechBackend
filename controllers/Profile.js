const Profile = require("../models/Profile");
const User = require("../models/User");

//updateProfile handler
exports.updateProfile = async (req, res) => {
  try {
    //Fetching data from request body & user ID
    const { dateOfBirth = "", about = "", contactNumber, gender } = req.body;
    const id = req.user.id;
    //Validating data
    if (!contactNumber || !gender || !id) {
      return res.status(400).json({
        success: false,
        message: "Enter all compulsory fields.",
      });
    }

    //Finding profile
    const userDetails = await User.findById(id);
    const profileId = userDetails.additionalDetails;
    const profileDetails = await Profile.findById(profileId);

    //Update profile
    profileDetails.dateOfBirth = dateOfBirth;
    profileDetails.about = about;
    profileDetails.gender = gender;
    profileDetails.contactNumber = contactNumber;
    await profileDetails.save();

    //Return response
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      profileDetails,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Couldn't update the profile.",
      error: error.message,
    });
  }
};

//deleteAccount handler
exports.deleteAccount = async (req, res) => {
  try {
    //Getting ID
    const id = req.user.id;

    //Validation
    const userDetails = await User.findById(id);
    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    //Delete Profile(ie, additionalDetails)
    await Profile.findByIdAndDelete({ _id: userDetails.additionalDetails });

    //HW: enrolledStudents count should decrease by one
    //HW: Schedule delete after a fixed time, not immediately
    //HW:Cron job

    //Delete User
    await User.findByIdAndDelete({ _id: id });

    //Return response
    return res.status(200).json({
      success: true,
      message: "Account deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Couldn't delete the account.",
      error: error.message,
    });
  }
};

//getAllUserDetails handler
exports.getAllUserDetails = async (req, res) => {
  try {
    //Fetching id of the user
    const id = req.user.id;

    //Getting user details
    const userDetails = await User.findById(id)
      .populate("additionalDetails")
      .exec();

    //Returning appropriate response
    return res.status(200).json({
      success: true,
      message: "Fetched all details of user successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Couldn't get all deatils of the user.",
      error: error.message,
    });
  }
};
