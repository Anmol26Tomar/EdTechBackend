const RatingAndReview = require("../models/RatingAndReview");
const Course = require("../models/Course");

//createRating handler function
exports.createRating = async (req, res) => {
  try {
    //Get user ID
    const userId = req.user.id;

    //Fetch data from request body
    const { rating, review, courseId } = req.body;

    //Check if user is enrolled
    const courseDetails = await Course.findOne({
      _id: courseId,
      studentsEnrolled: { $elemMatch: { $eq: userId } },
    });
    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: "Student is not enrolled in the course.",
      });
    }

    //Check if user has already not reviewed the course
    const alreadyReviewed = await RatingAndReview.findOne({
      user: userId,
      course: courseId,
    });
    if (alreadyReviewed) {
      return res.status(403).json({
        success: false,
        message: "User has already reviewed this course.",
      });
    }

    //Create rating & review
    const ratingReview = await RatingAndReview.create({
      rating,
      review,
      course: courseId,
      user: user,
    });

    //Update course with rating & reviewId
    const updatedCourseDetails = await Course.findByIdAndUpdate(
      { _id: courseId },
      {
        $push: {
          ratingAndReviews: ratingReview._id,
        },
      },
      { new: true }
    );
    console.log(updatedCourseDetails);

    //Returning response
    return res.status(200).json({
      success: true,
      message: "Course rated & reviewed successfully.",
      ratingReview,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not rate & review the course.",
    });
  }
};

//getAverageRating handler function
exports.getAverageRating = async (req, res) => {
  try {
    //Fetching course Id
    const courseId = req.body.courseId;

    //Calcuating average rating
    const result = await RatingAndReview.aggregrate([
      {
        $match: {
          course: new mongoose.Types.ObjectId(courseId),
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
        },
      },
    ]);

    //Return the rating
    if (result.length > 0) {
      return res.status(200).json({
        success: true,
        message: "Rating of course found successfully.",
        averageRating: result[0].averageRating,
      });
    }

    //Course is unrated & unreviewed
    return res.status(200).json({
      success: true,
      message: "Unrated course.",
      averageRating: 0,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not find average rating.",
    });
  }
};

//getAllRatingAndReviews handler function
exports.getAllRating = async (req, res) => {
  try {
    const allReviews = await RatingAndReview.find({})
      .sort({ rating: "desc" })
      .populate({
        path: "user",
        select: "firstName lastName email image",
      })
      .populate({
        path: "course",
        select: "courseName",
      })
      .exec();

    return res.status(200).json({
      success: true,
      message: "All reviews fetched successfully.",
      data: allReviews,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not get all ratings.",
    });
  }
};
