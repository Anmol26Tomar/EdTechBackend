const SubSection = require("../models/SubSection");
const Section = require("../models/Section");
const uploadImageToCloudinary = require("../utils/imageUploader");

//createSubSection handler
exports.createSubSection = async (req, res) => {
  try {
    //Fetching data from request body
    const { sectionId, title, timeDuration, description } = req.body;

    //Extracting video file
    const video = req.files.videoFile;

    //Validation
    if (!sectionId || !title || !timeDuration || !description || !video) {
      return res.status(400).json({
        success: false,
        message: "Please make sure to enter all fields.",
      });
    }

    //Uploading video to cloudinary
    const uploadDetails = await uploadImageToCloudinary(
      videoFile,
      process.env.FOLDER_NAME
    );

    //Creating sub-section
    const subSectionDetails = await SubSection.create({
      title: title,
      timeDuration: timeDuration,
      description: description,
      videoUrl: uploadDetails.secure_url,
    });

    //Inserting ID of newly created subsection in section
    const updatedSection = await Section.findByIdAndUpdate(
      { _id: sectionId },
      {
        $push: { subSection: subSectionDetails._id },
      },
      { new: true }
    );
    //HW:Populate it as well

    //Returning the response
    return res.status(200).json({
      success: true,
      message: "Subsection created successfully.",
      updatedSection,
    });
  } catch (error) {
    return res.status(500).json({
      success: true,
      message: "Could not create subsection.",
      error: error.message,
    });
  }
};

//HW:
//updatesubsection
//deletesubsection
