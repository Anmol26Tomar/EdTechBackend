const mongoose = require("mongoose");

require("dotenv").config();

exports.connect = () => {
  mongoose
    .connect(process.env.MONGODB_URL)
    .then(() => {
      console.log("DB connected sucessfully.");
    })
    .catch((error) => {
      console.log("DB could not connect successfully.");
      console.log(error.message);
      process.exit(1);
    });
};
