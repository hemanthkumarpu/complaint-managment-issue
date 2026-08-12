const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema(
  {
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    path: String,
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
    },
    status: {
      type: String,
      enum: ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED'],
      default: 'PENDING',
    },
    location: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    attachments: [attachmentSchema],
    resolutionNote: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

complaintSchema.pre('save', async function () {
  if (!this.complaintId) {
    const lastComplaint = await this.constructor.findOne({}, { complaintId: 1 }).sort({ createdAt: -1 });
    let lastNum = 0;
    if (lastComplaint && lastComplaint.complaintId) {
      const match = lastComplaint.complaintId.match(/CMP-(\d+)/);
      if (match) {
        lastNum = parseInt(match[1], 10);
      }
    }
    this.complaintId = `CMP-${String(lastNum + 1).padStart(6, '0')}`;
  }
});

module.exports = mongoose.model('Complaint', complaintSchema);