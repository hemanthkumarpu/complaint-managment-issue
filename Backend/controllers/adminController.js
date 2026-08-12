const Complaint = require('../models/Complaint');
const User = require('../models/User');

const getAllComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find()
      .populate('createdBy', 'name email role department')
      .populate('assignedTo', 'name email role department')
      .sort({ createdAt: -1 });

    return res.status(200).json({ complaints });
  } catch (error) {
    next(error);
  }
};

const assignComplaint = async (req, res, next) => {
  try {
    const { assignedTo } = req.body;

    if (!assignedTo) {
      return res.status(400).json({ message: 'assignedTo is required' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const staffUser = await User.findById(assignedTo);
    if (!staffUser || !['STAFF', 'ADMIN'].includes(staffUser.role)) {
      return res.status(400).json({ message: 'assignedTo must be a valid STAFF or ADMIN user' });
    }

    complaint.assignedTo = assignedTo;
    if (complaint.status === 'PENDING' || complaint.status === 'REOPENED') {
      complaint.status = 'ASSIGNED';
    }

    await complaint.save();

    return res.status(200).json({ message: 'Complaint assigned successfully', complaint });
  } catch (error) {
    next(error);
  }
};

const updatePriority = async (req, res, next) => {
  try {
    const { priority } = req.body;

    if (!priority) {
      return res.status(400).json({ message: 'priority is required' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.priority = priority;
    await complaint.save();

    return res.status(200).json({ message: 'Priority updated successfully', complaint });
  } catch (error) {
    next(error);
  }
};

const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'status is required' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const allowedTransitions = {
      PENDING: ['ASSIGNED'],
      ASSIGNED: ['IN_PROGRESS'],
      IN_PROGRESS: ['RESOLVED'],
      RESOLVED: ['CLOSED', 'REOPENED'],
      REOPENED: ['ASSIGNED'],
    };

    const allowedNextStatuses = allowedTransitions[complaint.status] || [];
    if (!allowedNextStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status transition from ${complaint.status} to ${status}` });
    }

    complaint.status = status;
    await complaint.save();

    return res.status(200).json({ message: 'Complaint status updated successfully', complaint });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllComplaints, assignComplaint, updatePriority, updateComplaintStatus };