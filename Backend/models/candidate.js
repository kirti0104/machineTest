const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: [true, "File name is required"],
  },
  fileType: {
    type: String,
    required: [true, "File type is required"],
    enum: ["image", "pdf"],
    lowercase: true,
  },
  filePath: {
    type: String,
    required: [true, "File path is required"],
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

const CandidateSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: 3,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email",
      ],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      match: [/^[0-9]{10}$/, "Phone number must be 10 digits"],
    },
    dob: {
      type: Date,
      required: [true, "Date of birth is required"],
      validate: {
        validator: function (value) {
          const age = new Date().getFullYear() - value.getFullYear();
          return age >= 18;
        },
        message: "Candidate must be at least 18 years old",
      },
    },
    residentialAddress: {
      street1: {
        type: String,
        required: [true, "Residential street1 is required"],
      },
      street2: {
        type: String,
        required: [true, "Residential street2 is required"],
      },
      city: {
        type: String,
        required: [true, "City is required"],
      },
      state: {
        type: String,
        required: [true, "State is required"],
      },
      zipcode: {
        type: String,
        required: [true, "Zipcode is required"],
      },
    },
    permanentAddress: {
      street1: String,
      street2: String,
      city: String,
      state: String,
      zipcode: String,
    },
    sameAsResidential: {
      type: Boolean,
      default: false,
    },
    documents: {
      type: [DocumentSchema],
      required: [true, "Documents are required"],
      validate: {
        validator: function (v) {
          return v && v.length >= 2;
        },
        message: "At least 2 documents are required",
      },
    },
  },
  { timestamps: true }
);

// Custom validation for permanent address
CandidateSchema.pre("save", function (next) {
  if (!this.sameAsResidential) {
    if (!this.permanentAddress.street1 || !this.permanentAddress.street2) {
      throw new Error(
        "Permanent address street1 and street2 are required when 'Same as Residential' is not checked"
      );
    }
  }
  next();
});

module.exports = mongoose.model("Candidate", CandidateSchema);
