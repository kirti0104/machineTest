const Candidate = require("../models/candidate");
const path = require("path");
const fs = require("fs");

// Validate file type based on file extension
const validateFileType = (fileName, fileType) => {
  const allowedImageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".bmp"];
  const allowedPdfExtensions = [".pdf"];

  const fileExtension = path.extname(fileName).toLowerCase();

  if (fileType === "image") {
    return allowedImageExtensions.includes(fileExtension);
  } else if (fileType === "pdf") {
    return allowedPdfExtensions.includes(fileExtension);
  }

  return false;
};

// Create a new candidate with documents
const createCandidate = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      dob,
      residentialAddress,
      permanentAddress,
      sameAsResidential,
      documents,
    } = req.body;

    // Validate documents
    if (!documents || documents.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least 2 documents are required",
      });
    }

    // Validate document file types
    for (let doc of documents) {
      if (!validateFileType(doc.fileName, doc.fileType)) {
        return res.status(400).json({
          success: false,
          message: `Invalid file type for ${doc.fileName}. ${doc.fileType} files must have appropriate extension.`,
        });
      }
    }

    // Validate age
    const birthDate = new Date(dob);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (age < 18 || (age === 18 && monthDiff < 0)) {
      return res.status(400).json({
        success: false,
        message: "Candidate must be at least 18 years old",
      });
    }

    // Validate permanent address if not same as residential
    if (!sameAsResidential) {
      if (
        !permanentAddress ||
        !permanentAddress.street1 ||
        !permanentAddress.street2
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Permanent address is required when 'Same as Residential' is not checked",
        });
      }
    }

    const candidateData = {
      fullName,
      email,
      phone,
      dob,
      residentialAddress,
      sameAsResidential,
      documents,
    };

    if (!sameAsResidential) {
      candidateData.permanentAddress = permanentAddress;
    }

    const candidate = new Candidate(candidateData);
    await candidate.save();

    res.status(201).json({
      success: true,
      message: "Candidate created successfully",
      candidate,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all candidates
const getAllCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find();
    res.json({
      success: true,
      count: candidates.length,
      candidates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get candidate by ID
const getCandidateById = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found",
      });
    }
    res.json({
      success: true,
      candidate,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update candidate
const updateCandidate = async (req, res) => {
  try {
    const { documents, sameAsResidential, permanentAddress, dob } = req.body;

    // Validate age if dob is being updated
    if (dob) {
      const birthDate = new Date(dob);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (age < 18 || (age === 18 && monthDiff < 0)) {
        return res.status(400).json({
          success: false,
          message: "Candidate must be at least 18 years old",
        });
      }
    }

    // Validate documents if provided
    if (documents && documents.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least 2 documents are required",
      });
    }

    if (documents) {
      for (let doc of documents) {
        if (!validateFileType(doc.fileName, doc.fileType)) {
          return res.status(400).json({
            success: false,
            message: `Invalid file type for ${doc.fileName}`,
          });
        }
      }
    }

    // Validate permanent address
    if (sameAsResidential === false) {
      if (
        !permanentAddress ||
        !permanentAddress.street1 ||
        !permanentAddress.street2
      ) {
        return res.status(400).json({
          success: false,
          message: "Permanent address is required",
        });
      }
    }

    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found",
      });
    }

    res.json({
      success: true,
      message: "Candidate updated successfully",
      candidate,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete candidate
const deleteCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found",
      });
    }
    res.json({
      success: true,
      message: "Candidate deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createCandidate,
  getAllCandidates,
  getCandidateById,
  updateCandidate,
  deleteCandidate,
};
