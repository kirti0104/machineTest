import React, { useState } from "react";
import axios from "axios";
import "./CandidateForm.css";

const CandidateForm = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    dob: "",
    residentialAddress: {
      street1: "",
      street2: "",
      city: "",
      state: "",
      zipcode: "",
    },
    permanentAddress: {
      street1: "",
      street2: "",
      city: "",
      state: "",
      zipcode: "",
    },
    sameAsResidential: false,
    documents: [],
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handleAddressChange = (e, type) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [type]: {
        ...formData[type],
        [name]: value,
      },
    });
  };

  const handleCheckboxChange = (e) => {
    setFormData({
      ...formData,
      sameAsResidential: e.target.checked,
    });
  };

  const handleDocumentChange = (e) => {
    const { name, value } = e.target;
    const index = parseInt(name.split("-")[1]);

    const newDocuments = [...formData.documents];
    if (!newDocuments[index]) {
      newDocuments[index] = {};
    }

    if (name.startsWith("fileName")) {
      newDocuments[index].fileName = value;
    } else if (name.startsWith("fileType")) {
      newDocuments[index].fileType = value;
    }

    setFormData({
      ...formData,
      documents: newDocuments,
    });
  };

  const handleFileUpload = (e, index) => {
    const file = e.target.files[0];
    if (file) {
      const newDocuments = [...formData.documents];
      if (!newDocuments[index]) {
        newDocuments[index] = {};
      }
      newDocuments[index].filePath = file;
      newDocuments[index].fileName = file.name;

      setFormData({
        ...formData,
        documents: newDocuments,
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ""))) {
      newErrors.phone = "Phone number must be 10 digits";
    }

    if (!formData.dob) {
      newErrors.dob = "Date of birth is required";
    } else {
      const birthDate = new Date(formData.dob);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (age < 18 || (age === 18 && monthDiff < 0)) {
        newErrors.dob = "Candidate must be at least 18 years old";
      }
    }

    if (!formData.residentialAddress.street1.trim()) {
      newErrors.residentialStreet1 = "Residential street1 is required";
    }

    if (!formData.residentialAddress.street2.trim()) {
      newErrors.residentialStreet2 = "Residential street2 is required";
    }

    if (!formData.residentialAddress.city.trim()) {
      newErrors.residentialCity = "City is required";
    }

    if (!formData.residentialAddress.state.trim()) {
      newErrors.residentialState = "State is required";
    }

    if (!formData.residentialAddress.zipcode.trim()) {
      newErrors.residentialZipcode = "Zipcode is required";
    }

    if (!formData.sameAsResidential) {
      if (!formData.permanentAddress.street1.trim()) {
        newErrors.permanentStreet1 = "Permanent street1 is required";
      }

      if (!formData.permanentAddress.street2.trim()) {
        newErrors.permanentStreet2 = "Permanent street2 is required";
      }

      if (!formData.permanentAddress.city.trim()) {
        newErrors.permanentCity = "City is required";
      }

      if (!formData.permanentAddress.state.trim()) {
        newErrors.permanentState = "State is required";
      }

      if (!formData.permanentAddress.zipcode.trim()) {
        newErrors.permanentZipcode = "Zipcode is required";
      }
    }

    if (formData.documents.length < 2) {
      newErrors.documents = "At least 2 documents are required";
    } else {
      for (let i = 0; i < formData.documents.length; i++) {
        if (!formData.documents[i].fileName) {
          newErrors[`document${i}Name`] = "Document name is required";
        }
        if (!formData.documents[i].fileType) {
          newErrors[`document${i}Type`] = "Document type is required";
        }
        if (!formData.documents[i].filePath) {
          newErrors[`document${i}File`] = "Document file is required";
        } else {
          const file = formData.documents[i].filePath;
          const validImageTypes = [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/bmp",
          ];
          const validPdfType = "application/pdf";
          const fileType = formData.documents[i].fileType;

          if (fileType === "image" && !validImageTypes.includes(file.type)) {
            newErrors[`document${i}File`] =
              "Selected file is not a valid image";
          } else if (fileType === "pdf" && file.type !== validPdfType) {
            newErrors[`document${i}File`] = "Selected file is not a valid PDF";
          }
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setSuccessMessage("");

    try {
      const submitData = {
        ...formData,
        documents: formData.documents.map((doc) => ({
          fileName: doc.fileName,
          fileType: doc.fileType,
          filePath: doc.filePath.name,
        })),
      };

      const response = await axios.post(
        "http://localhost:5000/api/candidate",
        submitData
      );

      if (response.data.success) {
        setSuccessMessage("Candidate submitted successfully!");
        setFormData({
          fullName: "",
          email: "",
          phone: "",
          dob: "",
          residentialAddress: {
            street1: "",
            street2: "",
            city: "",
            state: "",
            zipcode: "",
          },
          permanentAddress: {
            street1: "",
            street2: "",
            city: "",
            state: "",
            zipcode: "",
          },
          sameAsResidential: false,
          documents: [],
        });
        setErrors({});
      }
    } catch (error) {
      setErrors({
        submit: error.response?.data?.message || "Error submitting form",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="candidate-form-container">
      <h1>Candidate Document Submission Form</h1>
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}
      {errors.submit && <div className="error-message">{errors.submit}</div>}

      <form onSubmit={handleSubmit}>
        {/* Personal Information */}
        <fieldset>
          <legend>Personal Information</legend>

          <div className="form-group">
            <label>
              Full Name <span className="required">*</span>
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleInputChange}
              placeholder="Enter your full name"
            />
            {errors.fullName && (
              <span className="error">{errors.fullName}</span>
            )}
          </div>

          <div className="form-group">
            <label>
              Email <span className="required">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter your email"
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>
              Phone Number <span className="required">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="Enter 10-digit phone number"
            />
            {errors.phone && <span className="error">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label>
              Date of Birth <span className="required">*</span>
            </label>
            <input
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleInputChange}
            />
            {errors.dob && <span className="error">{errors.dob}</span>}
          </div>
        </fieldset>

        {/* Residential Address */}
        <fieldset>
          <legend>Residential Address</legend>

          <div className="form-group">
            <label>
              Street 1 <span className="required">*</span>
            </label>
            <input
              type="text"
              name="street1"
              value={formData.residentialAddress.street1}
              onChange={(e) => handleAddressChange(e, "residentialAddress")}
              placeholder="Enter street 1"
            />
            {errors.residentialStreet1 && (
              <span className="error">{errors.residentialStreet1}</span>
            )}
          </div>

          <div className="form-group">
            <label>
              Street 2 <span className="required">*</span>
            </label>
            <input
              type="text"
              name="street2"
              value={formData.residentialAddress.street2}
              onChange={(e) => handleAddressChange(e, "residentialAddress")}
              placeholder="Enter street 2"
            />
            {errors.residentialStreet2 && (
              <span className="error">{errors.residentialStreet2}</span>
            )}
          </div>

          <div className="form-group">
            <label>
              City <span className="required">*</span>
            </label>
            <input
              type="text"
              name="city"
              value={formData.residentialAddress.city}
              onChange={(e) => handleAddressChange(e, "residentialAddress")}
              placeholder="Enter city"
            />
            {errors.residentialCity && (
              <span className="error">{errors.residentialCity}</span>
            )}
          </div>

          <div className="form-group">
            <label>
              State <span className="required">*</span>
            </label>
            <input
              type="text"
              name="state"
              value={formData.residentialAddress.state}
              onChange={(e) => handleAddressChange(e, "residentialAddress")}
              placeholder="Enter state"
            />
            {errors.residentialState && (
              <span className="error">{errors.residentialState}</span>
            )}
          </div>

          <div className="form-group">
            <label>
              Zipcode <span className="required">*</span>
            </label>
            <input
              type="text"
              name="zipcode"
              value={formData.residentialAddress.zipcode}
              onChange={(e) => handleAddressChange(e, "residentialAddress")}
              placeholder="Enter zipcode"
            />
            {errors.residentialZipcode && (
              <span className="error">{errors.residentialZipcode}</span>
            )}
          </div>
        </fieldset>

        {/* Same as Residential Checkbox */}
        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              checked={formData.sameAsResidential}
              onChange={handleCheckboxChange}
            />
            Same as Residential
          </label>
        </div>

        {/* Permanent Address */}
        {!formData.sameAsResidential && (
          <fieldset>
            <legend>Permanent Address</legend>

            <div className="form-group">
              <label>
                Street 1 <span className="required">*</span>
              </label>
              <input
                type="text"
                name="street1"
                value={formData.permanentAddress.street1}
                onChange={(e) => handleAddressChange(e, "permanentAddress")}
                placeholder="Enter street 1"
              />
              {errors.permanentStreet1 && (
                <span className="error">{errors.permanentStreet1}</span>
              )}
            </div>

            <div className="form-group">
              <label>
                Street 2 <span className="required">*</span>
              </label>
              <input
                type="text"
                name="street2"
                value={formData.permanentAddress.street2}
                onChange={(e) => handleAddressChange(e, "permanentAddress")}
                placeholder="Enter street 2"
              />
              {errors.permanentStreet2 && (
                <span className="error">{errors.permanentStreet2}</span>
              )}
            </div>

            <div className="form-group">
              <label>
                City <span className="required">*</span>
              </label>
              <input
                type="text"
                name="city"
                value={formData.permanentAddress.city}
                onChange={(e) => handleAddressChange(e, "permanentAddress")}
                placeholder="Enter city"
              />
              {errors.permanentCity && (
                <span className="error">{errors.permanentCity}</span>
              )}
            </div>

            <div className="form-group">
              <label>
                State <span className="required">*</span>
              </label>
              <input
                type="text"
                name="state"
                value={formData.permanentAddress.state}
                onChange={(e) => handleAddressChange(e, "permanentAddress")}
                placeholder="Enter state"
              />
              {errors.permanentState && (
                <span className="error">{errors.permanentState}</span>
              )}
            </div>

            <div className="form-group">
              <label>
                Zipcode <span className="required">*</span>
              </label>
              <input
                type="text"
                name="zipcode"
                value={formData.permanentAddress.zipcode}
                onChange={(e) => handleAddressChange(e, "permanentAddress")}
                placeholder="Enter zipcode"
              />
              {errors.permanentZipcode && (
                <span className="error">{errors.permanentZipcode}</span>
              )}
            </div>
          </fieldset>
        )}

        {/* Documents */}
        <fieldset>
          <legend>Documents (Minimum 2 Required)</legend>
          {errors.documents && (
            <span className="error">{errors.documents}</span>
          )}

          {[0, 1].map((index) => (
            <div key={index} className="document-section">
              <h3>Document {index + 1}</h3>

              <div className="form-group">
                <label>
                  File Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name={`fileName-${index}`}
                  value={formData.documents[index]?.fileName || ""}
                  onChange={(e) => handleDocumentChange(e)}
                  placeholder="Enter file name"
                />
                {errors[`document${index}Name`] && (
                  <span className="error">
                    {errors[`document${index}Name`]}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>
                  File Type <span className="required">*</span>
                </label>
                <select
                  name={`fileType-${index}`}
                  value={formData.documents[index]?.fileType || ""}
                  onChange={(e) => handleDocumentChange(e)}
                >
                  <option value="">Select file type</option>
                  <option value="image">Image (JPG, PNG, GIF, BMP)</option>
                  <option value="pdf">PDF</option>
                </select>
                {errors[`document${index}Type`] && (
                  <span className="error">
                    {errors[`document${index}Type`]}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>
                  Upload File <span className="required">*</span>
                </label>
                <input
                  type="file"
                  accept={
                    formData.documents[index]?.fileType === "image"
                      ? "image/*"
                      : ".pdf"
                  }
                  onChange={(e) => handleFileUpload(e, index)}
                />
                {errors[`document${index}File`] && (
                  <span className="error">
                    {errors[`document${index}File`]}
                  </span>
                )}
                {formData.documents[index]?.fileName && (
                  <p className="file-selected">
                    Selected: {formData.documents[index].fileName}
                  </p>
                )}
              </div>
            </div>
          ))}
        </fieldset>

        <button type="submit" disabled={loading} className="submit-button">
          {loading ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
};

export default CandidateForm;
