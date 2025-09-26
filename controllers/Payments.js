const { instance } = require("../config/razorpay");
const Course = require("../models/Course");
const User = require("../models/User");
const mailSender = require("../utils/mailSender");

//Capture the payment & initiate the Razorpay order
exportS.capturePayment = async (req, res) => {
  try {
    //Getting Course & User IDs
    const { course_id } = req.body;
    const userId = req.user.id;
    //Validation
    //Valid Course ID
    if (!course_id) {
      return res.json({
        success: false,
        message: "Invalid course ID.",
      });
    }
    //Valid Course Detail
    let course;
    try {
      course = await Course.findById(course_id);
      if (!course) {
        return res.json({
          success: false,
          message: "Could not find the course details.",
        });
      }
      //User hasn't already paid for the course
      const uid = new mongoose.Types.ObjectId(userId);
      if (course.studentsEnrolled.includes(uid)) {
        return res.status(200).json({
          success: false,
          message: "User has already bought the course.",
        });
      }
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
    //Creating order
    const amount = course.price;
    const currency = "INR";
    const options = {
      amount: amount * 100,
      currency,
      receipt: Math.random(Date.now()).toString(),
      notes: {
        courseId: course_id,
        userId,
      },
    };
    try {
      //Initiating payment using razorpay
      const paymentResponse = await instance.orders.create(options);
      console.log(paymentResponse);
      //Returning response
      return res.status(200).json({
        success: true,
        courseName: course.courseName,
        courseDescription: course.courseDescription,
        thumbnail: course.thumbnail,
        orderId: paymentResponse.id,
        currency: paymentResponse.currency,
        amount: paymentResponse.amount,
      });
    } catch (error) {
      console.log(error);
      res.json({
        success: false,
        message: "Could not initiate response.",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Some error occurred.",
    });
  }
};

//Verify signature of razorpay and server
exports.verifySignature = async (req, res) => {
  const webhookSecret = "12345678";
  const signature = req.headers("x-razorpay-signature");
  const shasum = crypto.createHmac("sha256", webhookSecret);
  shasum.update(JSON.stringify(req.body));
  const digest = shasum.digest("hex");

  if (signature === digest) {
    console.log("Payment is authorized.");
    const { courseId, userId } = req.body.payload.payment.entity.notes;
    try {
      //Fulfilling the actions
      //Find the coiurse and enroll the student in it.
      const enrolledCourse = await Course.findOneAndUpdate(
        { _id: courseId },
        { $push: { studentsEnrolled: userId } },
        { new: true }
      );
      if (!enrolledCourse) {
        return res.status(500).json({
          success: false,
          message: "Course not found.",
        });
      }
      console.log(enrolledCourse);
      //Find the student & add the course to their list of enrolled courses
      const enrolledStudent = await User.findOneAndUpdate(
        { _id: userId },
        {
          $push: { courses: courseId },
        },
        { new: true }
      );
      console.log(enrolledStudent);
      //Sending the mail
      const emailResponse = await mailSender(
        enrolledStudent.email,
        "Thanks for buying our course.",
        "Congrats on buying the course."
      );
      console.log(emailResponse);
      return res.status(200).json({
        success: true,
        message: "Course bought successfully.",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  } else {
    return res.status(400).json({
      success: false,
      message: "Invalid signature.",
    });
  }
};
