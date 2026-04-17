import multer from "multer";
import path from "path";

// Storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  console.log("FILE TYPE:", file.mimetype);

  if (file.mimetype && file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    console.log("Rejected file type:", file.mimetype);
    cb(null, false); // don't crash server
  }
};

// Export
const upload = multer({
  storage,
  fileFilter
});

export { upload };