
const httpStatus = require("http-status");
const { Cart, Product } = require("../models");
const ApiError = require("../utils/ApiError");

/**
 * Fetches cart for a user
 */
const getCartByUser = async (user) => {
  const cart = await Cart.findOne({ email: user.email });

  if (!cart) {
    throw new ApiError(httpStatus.NOT_FOUND, "User does not have a cart");
  }

  return cart;
};

/**
 * Adds a new product to cart
 */
const addProductToCart = async (user, productId, quantity) => {
  let cart = await Cart.findOne({ email: user.email });

  // Create a cart if the user does not have one
  if (!cart) {
    try {
      cart = await Cart.create({
        email: user.email,
        cartItems: [],
      });
  
      if (!cart) {
        throw new Error("Cart creation failed");
      }
    } catch (error) {
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Internal Server Error"
      );
    }
  }

  // Check whether the product is already in the cart
  const existingItem = cart.cartItems.find(
    (item) => item.product._id.toString() === productId
  );

  if (existingItem) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Product already in cart. Use the cart sidebar to update or remove product from cart"
    );
  }

  // Check whether the product exists in the database
  const product = await Product.findById(productId);

  if (!product) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Product doesn't exist in database"
    );
  }

  cart.cartItems.push({ product, quantity });

  await cart.save();

  return cart;
};

/**
 * Updates the quantity of an already existing product in cart
 */
const updateProductInCart = async (user, productId, quantity) => {
  const cart = await Cart.findOne({ email: user.email });

  if (!cart) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "User does not have a cart. Use POST to create cart and add a product"
    );
  }

  // Check whether the product exists in the database
  const product = await Product.findById(productId);

  if (!product) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Product doesn't exist in database"
    );
  }

  // Find the product in the user's cart
  const cartItem = cart.cartItems.find(
    (item) => item.product._id.toString() === productId
  );

  if (!cartItem) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Product not in cart");
  }

  cartItem.quantity = quantity;

  await cart.save();

  return cart;
};

/**
 * Deletes an already existing product in cart
 */
const deleteProductFromCart = async (user, productId) => {
  const cart = await Cart.findOne({ email: user.email });

  if (!cart) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User does not have a cart");
  }

  const cartItem = cart.cartItems.find(
    (item) => item.product._id.toString() === productId
  );

  if (!cartItem) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Product not in cart");
  }

  cart.cartItems = cart.cartItems.filter(
    (item) => item.product._id.toString() !== productId
  );

  await cart.save();

  return cart;
};
const checkout = async (user) => {
  const cart = await Cart.findOne({ email: user.email });

  if (!cart) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      "User does not have a cart"
    );
  }

  if (cart.cartItems.length === 0) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Cart is empty"
    );
  }

  if (!(await user.hasSetNonDefaultAddress())) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "User address is not set"
    );
  }

  const total = cart.cartItems.reduce(
    (sum, item) => sum + item.product.cost * item.quantity,
    0
  );

  if (user.walletMoney < total) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Insufficient wallet balance"
    );
  }

  user.walletMoney -= total;
  await user.save();

  cart.cartItems = [];
  await cart.save();

  return cart;
};

module.exports = {
  getCartByUser,
  addProductToCart,
  updateProductInCart,
  deleteProductFromCart,
  checkout,
};
