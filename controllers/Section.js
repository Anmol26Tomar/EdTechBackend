const Section = require("../models/Section");
const Course = require("../models/Course");

//createSection handler
exports.createSection = async (req, res) => {
  try {
    //Fetching data
    const { sectionId, courseId } = req.body;
    //Validating data
    if (!sectionId || !courseId) {
      return res.status(400).json({
        success: false,
        message: "Enter all fields.",
      });
    }
    //Creating section
    const newsection = await Section.create({ sectionName });
    //Inserting the newly created section ID in Course model
    const updatedCourseDetails = await Course.findByIdAndUpdate(
      courseId,
      {
        $push: {
          courseContent: newsection._id,
        },
      },
      { new: true }
    );
    //HW: populate on basis of section as well as subsection

    //Returning the response
    return res.status(200).json({
      success: true,
      message: "Successfully created section.",
      updatedCourseDetails,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not create section",
      error: error.message,
    });
  }
};

//updateSection handler
exports.updateSection = async (req, res) => {
  try {
    //Fetching data from request body
    const { sectionName, sectionId } = req.body;

    //Validating data
    if (!sectionName || sectionId) {
      return res.status(400).json({
        success: false,
        message: "Complete the field",
      });
    }

    //Updating data
    const section = await Section.findByIdAndUpdate(
      sectionId,
      { sectionName },
      { new: true }
    );

    //Returning the response
    return res.status(200).json({
      success: true,
      message: "Section updated successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not update section",
      error: error.message,
    });
  }
};

//deleteSection handler
exports.deleteSection = async (req, res) => {
  try {
    //Getting ID [Assuminng that the id has been sent in params]
    const { sectionId } = req.params;

    //Data validation
    if (!sectionId) {
      return res.status(400).josn({
        success: false,
        message: "Enter valid & non-emoty section ID.",
      });
    }

    //Deleting section using findByIdandDelete
    await Section.findByIdAndDelete(sectionId);

    //TODO:Delete section ID from Course schema as well

    /* DO 
    IT 
    EVENTUALLY.
    IT WILL BE DONE DURING TESTING
    HOME 
    WORK */

    //Returning the response
    return res.status(200).json({
      success: true,
      message: "Section deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not delete section.",
      error: error.message,
    });
  }
};
