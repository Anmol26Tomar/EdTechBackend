const Tag = require("../models/tags");

//Tag handler function
exports.createCategory = async (req, res) => {
  try {
    //Fetching data
    const { name, description } = req.body;

    //Data validation
    if (!name) {
      res.status(400).json({
        success: false,
        message: "Enter all fields.",
      });
    }

    //Create entry in the DB
    const categoryDetails = await Category.create({
      name: name,
      description: description,
    });
    console.log(categoryDetails);

    //Returning response
    return res.status(200).json({
      success: true,
      message: "Category created successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Couldn't create category.",
    });
  }
};

//getAllCategories handler function
exports.showAllCategories = async (req, res) => {
  try {
    const allTags = await Tag.find({}, { name: true, description: true });
    return res.status(200).json({
      success: true,
      message: "Fetched all tags successfully.",
      allTags,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Couldn't create tag.",
    });
  }
};

//categoryPageDetails
exports.categoryPageDetails = async (req, res) => {
  try {
    //Fetching category ID
    const { categoryId } = req.body;

    //Get courses for given ID
    const selectedCategory = await Category.findById(categoryId)
      .populate("courses")
      .exec();

    //Validate
    if (!selectedCategory) {
      return res.status(404).json({
        success: false,
        message: "Course with selected category not found.",
      });
    }

    //Get courses from other IDs [for sake of filling up the page]
    const differentCategories = await Category.find({
      _id: { $ne: categoryId },
    })
      .populate("courses")
      .exec();

    //Top selling courses
    //[HOMEWORK]
    //Return response
    return res.status(200).json({
      success: true,
      data: {
        selectedCategory,
        differentCategories,
      },
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
