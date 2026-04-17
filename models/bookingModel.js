import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    service: {
      type: mongoose.Schema.Types.Mixed, // keep flexible
      required: true,
    },

    technician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Technician",
      required: true,
    },

    date: {
      type: Date,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    address: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "in-progress", "completed", "cancelled"],
      default: "pending",
    },

    price: {
      type: Number,
      required: true,
      default: 1000, // safety fallback
    },

    //  BEFORE IMAGE (user uploads)
    beforeImage: {
      type: String,
      default: null,
    },

    //  AFTER IMAGE (technician uploads)
    afterImage: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true, //  auto createdAt & updatedAt
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;