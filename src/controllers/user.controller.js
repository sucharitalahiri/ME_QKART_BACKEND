
const httpStatus = require("http-status");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { userService } = require("../services");

/**
 * Get user details
 * - Fetch user using userId
 * - Return 404 if user does not exist
 * - Return 403 if authenticated user does not match requested user
 * - If q=address, return only the address
 */
const getUser = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.params.userId);

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.email !== req.user.email) {
    throw new ApiError(httpStatus.FORBIDDEN, "User not found");
  }

  if (req.query.q === "address") {
    const userAddress = await userService.getUserAddressById(
      req.params.userId
    );

    return res.status(httpStatus.OK).send({
      address: userAddress.address,
    });
  }

  res.status(httpStatus.OK).send(user);
});

/**
 * Update user's shipping address
 */
const setAddress = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.params.userId);

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.email !== req.user.email) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "User not authorized to access this resource"
    );
  }

  const address = await userService.setAddress(user, req.body.address);

  res.status(httpStatus.OK).send({
    address,
  });
});

module.exports = {
  getUser,
  setAddress,
};
