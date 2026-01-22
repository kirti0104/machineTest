# MERN Stack - Candidate Document Submission Form

This is a full-stack MERN application for candidate document submission with form validation.

## Project Structure

```
Mern machine test/
├── Backend/
│   ├── package.json
│   ├── server.js
│   ├── controller/
│   │   └── candidate.controller.js
│   ├── middleware/
│   │   └── multer.js
│   ├── models/
│   │   └── candidate.js
│   ├── routes/
│   │   └── candidate.routes.js
│   └── uploads/
└── Frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    ├── CandidateForm.js
    ├── CandidateForm.css
    ├── App.js
    ├── App.css
    └── index.js
```

## Requirements Met

1. ✅ All fields are mandatory (marked with \*)
2. ✅ Date of birth validation (Minimum age 18 years)
3. ✅ Conditional permanent address validation (mandatory only if "Same as Residential" is unchecked)
4. ✅ Minimum 2 documents required with file name, file type, and file upload
5. ✅ Document validation according to selected file type (image or PDF)
6. ✅ Backend: Node.js with Express.js
7. ✅ Database: MongoDB
8. ✅ Frontend: React.js

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (running locally on port 27017)

## Installation & Setup

### Backend Setup

1. Navigate to the Backend directory:

```bash
cd Backend
```

2. Install dependencies:

```bash
npm install
```

3. Ensure MongoDB is running:

```bash
# For Windows (if MongoDB is installed)
mongod
```

4. Create the `uploads` folder (if it doesn't exist):

```bash
mkdir uploads
```

### Frontend Setup

1. Navigate to the Frontend directory:

```bash
cd Frontend
```

2. Install dependencies:

```bash
npm install
```

## Running the Application

### Start Backend Server

1. Open a terminal in the `Backend` directory:

```bash
npm start
```

The server will start on `http://localhost:5000`

### Start Frontend Application

1. Open another terminal in the `Frontend` directory:

```bash
npm start
```

The React app will open in your browser at `http://localhost:3000`

## Form Fields

### Personal Information

- **Full Name** \* - Required field
- **Email** \* - Valid email format required
- **Phone Number** \* - 10 digits required
- **Date of Birth** \* - Minimum age 18 years

### Residential Address

- **Street 1** \* - Required
- **Street 2** \* - Required
- **City** \* - Required
- **State** \* - Required
- **Zipcode** \* - Required

### Permanent Address

- **Same as Residential** - Checkbox to copy residential address
- If unchecked, all permanent address fields become mandatory:
  - **Street 1** \* - Required
  - **Street 2** \* - Required
  - **City** \* - Required
  - **State** \* - Required
  - **Zipcode** \* - Required

### Documents

- Minimum 2 documents required
- Each document requires:
  - **File Name** \* - Name of the document
  - **File Type** \* - Image (JPG, PNG, GIF, BMP) or PDF
  - **File Upload** \* - Actual file to upload

## API Endpoints

### Base URL: `http://localhost:5000/api/candidate`

1. **Create Candidate** (POST)

   ```
   POST /api/candidate
   Body: {
     fullName, email, phone, dob,
     residentialAddress: { street1, street2, city, state, zipcode },
     permanentAddress: { street1, street2, city, state, zipcode },
     sameAsResidential: boolean,
     documents: [{ fileName, fileType, filePath }, ...]
   }
   ```

2. **Get All Candidates** (GET)

   ```
   GET /api/candidate
   ```

3. **Get Candidate by ID** (GET)

   ```
   GET /api/candidate/:id
   ```

4. **Update Candidate** (PUT)

   ```
   PUT /api/candidate/:id
   Body: Updated candidate data
   ```

5. **Delete Candidate** (DELETE)
   ```
   DELETE /api/candidate/:id
   ```

## Validation Rules

### Frontend Validation

- All required fields are validated before submission
- Email format validation
- Phone number must be 10 digits
- Date of birth must indicate age >= 18
- If "Same as Residential" is unchecked, permanent address is validated
- Document count must be >= 2
- File types are validated based on selected type

### Backend Validation

- All same validations are repeated on server
- Additional schema-level validation using Mongoose
- File type validation based on MIME types
- Age calculation validation

## Styling

The application uses custom CSS with:

- Responsive design (mobile-friendly)
- Form validation error displays
- Success message notifications
- Professional UI with proper spacing and colors

## Database Schema

### Candidate Model

```javascript
{
  fullName: String (required),
  email: String (required, unique format),
  phone: String (required, 10 digits),
  dob: Date (required, age >= 18),
  residentialAddress: {
    street1: String (required),
    street2: String (required),
    city: String (required),
    state: String (required),
    zipcode: String (required)
  },
  permanentAddress: {
    street1: String,
    street2: String,
    city: String,
    state: String,
    zipcode: String
  },
  sameAsResidential: Boolean (default: false),
  documents: [{
    fileName: String (required),
    fileType: String (required, enum: ['image', 'pdf']),
    filePath: String (required),
    uploadedAt: Date
  }] (minimum: 2),
  timestamps: true
}
```

## Troubleshooting

1. **MongoDB Connection Error**

   - Ensure MongoDB is running: `mongod`
   - Check if running on port 27017

2. **CORS Issues**

   - Backend CORS is configured to allow all origins
   - If issues persist, check that backend is running on port 5000

3. **File Upload Issues**

   - Ensure `uploads` folder exists in Backend directory
   - Check file permissions

4. **Port Already in Use**
   - Backend: Change port in server.js (currently 5000)
   - Frontend: React will prompt to use another port if 3000 is in use

## Notes

- All form fields marked with \* are mandatory
- Date of birth field prevents selection of dates that would make candidate under 18
- Document validation prevents submission of incorrect file types
- Database stores all submissions with timestamps
- Supports batch document uploads (minimum 2)

## Future Enhancements

- Document download functionality
- Candidate status tracking
- Admin dashboard for review
- Email notifications
- File size validation
- Document preview
- Edit submission capability
