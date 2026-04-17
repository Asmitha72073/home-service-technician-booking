import Booking from "../models/bookingModel.js";
import express from "express";
import { createBooking, getAllBookings } from "../controllers/bookingController.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

//  CREATE BOOKING
router.post("/", upload.single("problemImage"), createBooking);

//  GET ALL
router.get("/", getAllBookings);

//  GET TECHNICIAN COMPLETED WORK
router.get("/technician/:id", async (req, res) => {
  try {
    const bookings = await Booking.find({
      technician: req.params.id,
      status: "completed"
    });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

//  COMPLETE WORK + UPLOAD AFTER IMAGE
router.put("/complete/:id", upload.single("completionImage"), async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      {
        status: "completed",
        completionImage: req.file ? req.file.filename : null
      },
      { new: true }
    );

    res.json({ message: "Work completed", booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;