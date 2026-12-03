const mongoose = require('mongoose');
const { productSchema } = require('./product.model');
const config = require("../config/config")

// TODO: CRIO_TASK_MODULE_CART - Complete cartSchema, a Mongoose schema for "carts" collection
const cartSchema = new mongoose.Schema({
  email: {
      type: String,
      required: true,
      unique: true,
  },

  cartItems: [
      {
          product: {
              type: productSchema,
          },
          quantity: {
              type: Number,
          },
      },
  ],

  paymentOption: {
      type: String,
      default: "PAYMENT_OPTION_DEFAULT",
  },
});


/**
 * @typedef Cart
 */
const Cart = mongoose.model('Cart', cartSchema);

module.exports.Cart = Cart;