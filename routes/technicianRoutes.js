import express from "express";
import { addTechnician, getTechnicians, deleteTechnician } from "../controllers/technicianController.js";
import Technician from "../models/technicianModel.js";
const router = express.Router();

router.post("/add", addTechnician);
router.get("/", getTechnicians);
router.delete("/:id", deleteTechnician);
router.get("/:id", async (req, res) => {
  try {
    const technician = await Technician.findById(req.params.id);

    if (!technician) {
      return res.status(404).json({ message: "Technician not found" });
    }

    res.json(technician);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;