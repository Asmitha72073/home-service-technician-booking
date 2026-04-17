import Booking from "../models/bookingModel.js";
import Technician from "../models/technicianModel.js";
import mongoose from "mongoose";

//  CREATE BOOKING (WITH IMAGE UPLOAD)
export const createBooking = async (req, res) => {
  try {
    console.log("BODY:", req.body);     //  DEBUG
    console.log("FILE:", req.file);     //  DEBUG

    const user = req.body?.user;
    const service = req.body?.service;
    const technician = req.body?.technician;
    const date = req.body?.date;
    const time = req.body?.time;
    const address = req.body?.address;
    const price = req.body?.price;

    if (!user || !service || !technician || !date || !time || !address) {
      return res.status(400).json({ message: "Missing fields" });
    }
    

    // Convert technician to ObjectId
    let technicianId = technician;
    if (typeof technician === "string" && mongoose.Types.ObjectId.isValid(technician)) {
      technicianId = new mongoose.Types.ObjectId(technician);
    }

    //  CREATE BOOKING DATA
    const bookingData = {
      user,
      service,
      technician: technicianId,
      date: new Date(date),
      time,
      address,
      price: price || 200,

      //  IMAGE FIELD
      beforeImage: req.file ? req.file.filename : null
    };

    const booking = await Booking.create(bookingData);

    // Update technician availability
    if (mongoose.Types.ObjectId.isValid(technician)) {
      await Technician.findByIdAndUpdate(
        technician,
        { available: false },
        { new: true }
      );
    }

    res.status(201).json({
      message: "Booking created successfully",
      booking
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

//  GET USER BOOKINGS
export const getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;

    const bookings = await Booking.find({ user: userId })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//  GET ALL BOOKINGS
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//  UPDATE BOOKING STATUS
export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await Booking.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate("user", "name email");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({
      message: "Booking status updated successfully",
      booking
    });

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

//  CANCEL BOOKING
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findByIdAndUpdate(
      id,
      { status: "cancelled" },
      { new: true }
    ).populate("user", "name email");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({
      message: "Booking cancelled successfully",
      booking
    });

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

//  GET BOOKING BY ID
export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id)
      .populate("user", "name email");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json(booking);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};