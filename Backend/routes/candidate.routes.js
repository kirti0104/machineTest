const express = require("express");
const multer = require("multer");
const router = express.Router();
const Candidate = require("../models/candidate");
const controller = require("../controller/candidate.controller");

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "image/jpeg" ||
    file.mimetype === "image/png" ||
    file.mimetype === "application/pdf"
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only image or pdf allowed"), false);
  }
};

const upload = multer({ storage, fileFilter });

// Routes
router.post("/", controller.createCandidate);
router.get("/", controller.getAllCandidates);
router.get("/:id", controller.getCandidateById);
router.put("/:id", controller.updateCandidate);
router.delete("/:id", controller.deleteCandidate);

module.exports = router;
