const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');

/**
 * Builds a query object to find a complaint by either its MongoDB _id or custom complaintId (e.g. CMP-000001)
 * @param {string} id - The ID from req.params.id
 * @returns {object} Query object for Mongoose
 */
const getComplaintQuery = (id) => {
  if (!id) return { _id: null };
  const trimmed = String(id).trim();
  
  if (mongoose.Types.ObjectId.isValid(trimmed) && String(new mongoose.Types.ObjectId(trimmed)) === trimmed) {
    return { $or: [{ _id: trimmed }, { complaintId: trimmed }] };
  }
  return { complaintId: trimmed };
};

/**
 * Finds a single complaint document by _id or complaintId
 * @param {string} id - The ID from req.params.id
 * @returns {Promise<Document>}
 */
const findComplaint = (id) => {
  return Complaint.findOne(getComplaintQuery(id));
};

module.exports = {
  getComplaintQuery,
  findComplaint,
};
