const Course = require("../models/Course");
const Category = require("../models/category");
const User = require("../models/User");
const { uploadImageToCloudinary } = require("../utils/imageUploader");

//createCourse handler function
exports.createCourse = async (req, res) => {
  try {
    //Fetching data
    const { courseName, courseDescription, whatYouWillLearn, price, category } =
      req.body;

    //Fetching course thumbnail
    const thumbnail = req.files.thumbnailImage;

    //Validation
    if (
      !courseName ||
      !courseDescription ||
      !whatYouWillLearn ||
      !price ||
      !category ||
      !thumbnail
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter all fields.",
      });
    }

    //Check for instructor
    const userId = req.user.id;
    const instructorDetails = await User.findById(userId);
    console.log(instructorDetails);

    if (!instructorDetails) {
      return res.status(404).json({
        success: false,
        message: "Instructor does not exist in the DB.",
      });
    }

    //Check for tag validity
    const categoryDetails = await Category.findById(tag);
    if (!categoryDetails) {
      return res.status(404).json({
        success: false,
        message: "Categories not found.",
      });
    }

    //Uploading image to cloudinary
    const thumbnailImage = uploadImageToCloudinary(
      thumbnail,
      process.env.FOLDER_NAME
    );

    //Creating entry for new course
    const newCourse = await Course.create({
      courseName,
      courseDescription,
      instructor: instructorDetails._id,
      whatYouWillLearn: whatYouWillLearn,
      price,
      category: tagDetails._id,
      thumbnail: thumbnailImage.secure_url,
    });

    //Adding this new course to the user schema of the instructor
    await User.findByIdAndUpdate(
      { _id: instructorDetails._id },
      {
        $push: {
          course: newCourse._id,
        },
      },
      { new: true }
    );

    //Updating tag schema
    //Homework
    /* DO
    IT 
    EVENTUALLY */

    //Returning response
    return res.status(200).json({
      success: true,
      message: "Course created successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Couldn't create course.",
      error: error.message,
    });
  }
};

//getAllCourses handler function
exports.showAllCourses = async (req, res) => {
  try {
    const allCourses = await Course.find(
      {},
      {
        courseName: true,
        price: true,
        thumbnail: true,
        instructor: true,
        ratingAndReviews: true,
        studentsEnrolled: true,
      }
    )
      .populate("instructor")
      .exec();

    //Returning response
    return res.status(200).json({
      success: true,
      message: "Successfully fetched all courses.",
      data: allCourses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Couldn't fetch all courses.",
      error: error.message,
    });
  }
};

//getCourseDetails handler function
exports.getCourseDetails = async (req, res) => {
  try {
    //Getting Id
    const { courseId } = req.body;

    //Finding course details
    const courseDetails = await Course.find({ _id: courseId })
      .populate({
        paths: "instructor",
        populate: {
          paths: "additionalDetails",
        },
      })
      .populate("category")
      .populate("ratingAndReviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "SubSection",
        },
      })
      .exec();

    //Validation
    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: "Could not find course details.",
      });
    }

    //Returning successful response
    return res.status(200).json({
      success: true,
      message: "Course found successfully.",
      data: courseDetails,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
