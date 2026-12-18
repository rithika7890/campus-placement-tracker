import mongoose from 'mongoose';
import { STATUSES, LIMITS } from '../utils/validators.js';

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [LIMITS.companyName, `Company name must be at most ${LIMITS.companyName} characters`],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [LIMITS.jobRole, `Job role must be at most ${LIMITS.jobRole} characters`],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [LIMITS.location, `Location must be at most ${LIMITS.location} characters`],
    },
    applicationDate: { type: Date, required: [true, 'Application date is required'] },
    deadline: {
      type: Date,
      default: null,
      validate: {
        // Works on create/save. On findByIdAndUpdate `this` is the query, so the
        // controller-level validator is what enforces this rule for updates.
        validator(value) {
          return !value || !this.applicationDate || value >= this.applicationDate;
        },
        message: 'Deadline cannot be before the application date',
      },
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: `Status must be one of: ${STATUSES.join(', ')}` },
      default: 'Applied',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [LIMITS.notes, `Notes must be at most ${LIMITS.notes} characters`],
    },
  },
  { timestamps: true }
);

// Speeds up the default list view (sorted by date, filtered by status).
applicationSchema.index({ applicationDate: -1, createdAt: -1 });
applicationSchema.index({ status: 1 });

export default mongoose.model('Application', applicationSchema);
