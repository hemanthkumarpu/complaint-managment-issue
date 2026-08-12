const Complaint = require('../models/Complaint');

const getAssignedComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ assignedTo: req.user._id })
      .populate('createdBy', 'name email role department')
      .populate('assignedTo', 'name email role department')
      .sort({ createdAt: -1 });

    return res.status(200).json({ complaints });
  } catch (error) {
    next(error);
  }
};

const getAssignedComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('createdBy', 'name email role department')
      .populate('assignedTo', 'name email role department');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (!complaint.assignedTo || String(complaint.assignedTo._id) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    return res.status(200).json({ complaint });
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'status is required' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (!complaint.assignedTo || String(complaint.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const allowedTransitions = {
      ASSIGNED: ['IN_PROGRESS'],
      IN_PROGRESS: ['RESOLVED'],
      RESOLVED: ['CLOSED', 'REOPENED'],
      REOPENED: ['ASSIGNED'],
    };

    const currentStatus = complaint.status;
    const allowedNextStatuses = allowedTransitions[currentStatus] || [];

    if (!allowedNextStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status transition from ${currentStatus} to ${status}` });
    }

    complaint.status = status;
    await complaint.save();

    return res.status(200).json({ message: 'Status updated successfully', complaint });
  } catch (error) {
    next(error);
  }
};

const resolveComplaint = async (req, res, next) => {
  try {
    const { resolutionNote } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (!complaint.assignedTo || String(complaint.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!['IN_PROGRESS', 'REOPENED'].includes(complaint.status)) {
      return res.status(400).json({ message: 'Complaint must be in progress or reopened before resolution' });
    }

    complaint.status = 'RESOLVED';
    complaint.resolutionNote = resolutionNote || complaint.resolutionNote;
    await complaint.save();

    return res.status(200).json({ message: 'Complaint resolved successfully', complaint });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAssignedComplaints, getAssignedComplaintById, updateStatus, resolveComplaint };