// const httpStatus = require("http-status");
// const { User } = require("../../models");
// const ApiError = require("../../utils/ApiError");
// const bcrypt = require("bcryptjs");

// // Get user by ID
// const getUserById = async (id) => {
//   return User.findById(id);
// };

// // Get user by email
// const getUserByEmail = async (email) => {
//   return User.findOne({ email });
// };

// // Create a user
// const createUser = async (userBody) => {
//   if (await User.isEmailTaken(userBody.email)) {
//     throw new ApiError(httpStatus.OK, "Email already taken");
//   }

//   const user = await User.create({
//     ...userBody,
//     password: await bcrypt.hash(userBody.password, 10),
//   });

//   return user;
// };

// // Get user's email and address by ID
// const getUserAddressById = async (id) => {
//   return User.findById(id).select("email address");
// };

// // Update user's shipping address
// const setAddress = async (user, newAddress) => {
//   user.address = newAddress;
//   await user.save();

//   return user.address;
// };

// module.exports = {
//   getUserById,
//   getUserByEmail,
//   createUser,
//   getUserAddressById,
//   setAddress,
// };

// module.exports = router;


const express = require("express");
const auth = require("../../middlewares/auth");
const validate = require("../../middlewares/validate");
const userValidation = require("../../validations/user.validation");
const userController = require("../../controllers/user.controller");

const router = express.Router();

router.get(
  "/:userId",
  auth,
  validate(userValidation.getUser),
  userController.getUser
);

router.put(
  "/:userId",
  auth,
  validate(userValidation.setAddress),
  userController.setAddress
);

module.exports = router;
