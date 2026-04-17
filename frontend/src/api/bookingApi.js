import axios from "axios";

export const createBooking = async (formData) => {
  try {
    const res = await axios.post(
      "http://localhost:5000/api/bookings",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data", //  MUST
        },
      }
    );
    return res.data;
  } catch (err) {
    console.error("API Error:", err);
    throw err;
  }
};