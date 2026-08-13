const Complaint = require('../models/Complaint');
const { createNotification, notifyAdmins } = require('../utils/notification');
const { findComplaint } = require('../utils/complaintHelper');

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
    const complaint = await findComplaint(req.params.id)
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

    const complaint = await findComplaint(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (!complaint.assignedTo || String(complaint.assignedTo) !== String(req.user._id)) {
      if (req.user.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const allowedTransitions = {
      ASSIGNED: ['IN_PROGRESS'],
      IN_PROGRESS: ['RESOLVED'],
      RESOLVED: ['CLOSED', 'REOPENED'],
      REOPENED: ['ASSIGNED', 'IN_PROGRESS'],
    };

    const currentStatus = complaint.status;
    const allowedNextStatuses = allowedTransitions[currentStatus] || [];

    if (!allowedNextStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status transition from ${currentStatus} to ${status}` });
    }

    complaint.status = status;
    await complaint.save();

    // Notify creator
    await createNotification({
      recipient: complaint.createdBy,
      complaint: complaint._id,
      message: `Your complaint "${complaint.title}" is now ${status.replace('_', ' ')}`,
      type: 'STATUS_CHANGED',
    });

    return res.status(200).json({ message: 'Status updated successfully', complaint });
  } catch (error) {
    next(error);
  }
};

const resolveComplaint = async (req, res, next) => {
  try {
    const { resolutionNote } = req.body;

    const complaint = await findComplaint(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (!complaint.assignedTo || String(complaint.assignedTo) !== String(req.user._id)) {
      if (req.user.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    if (!['IN_PROGRESS', 'REOPENED', 'ASSIGNED'].includes(complaint.status)) {
      return res.status(400).json({ message: 'Complaint must be in progress before resolution' });
    }

    complaint.status = 'RESOLVED';
    complaint.resolutionNote = resolutionNote || complaint.resolutionNote || 'Resolved by staff';
    await complaint.save();

    // Notify creator to review and accept/reopen resolution
    await createNotification({
      recipient: complaint.createdBy,
      complaint: complaint._id,
      message: `Your complaint "${complaint.title}" has been RESOLVED. Please review and verify.`,
      type: 'RESOLVED',
    });

    // Notify admins
    await notifyAdmins({
      complaint: complaint._id,
      message: `Complaint "${complaint.title}" has been marked RESOLVED by staff.`,
      type: 'RESOLVED',
    });

    return res.status(200).json({ message: 'Complaint resolved successfully', complaint });
  } catch (error) {
    next(error);
  }
};

const getStaffStats = async (req, res, next) => {
  try {
    const staffId = req.params.staffId || req.user._id;
    const complaints = await Complaint.find({ assignedTo: staffId });

    const stats = {
      totalAssigned: complaints.length,
      pendingAccept: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0,
    };

    complaints.forEach((c) => {
      if (c.status === 'ASSIGNED') stats.pendingAccept++;
      else if (c.status === 'IN_PROGRESS') stats.inProgress++;
      else if (c.status === 'RESOLVED') stats.resolved++;
      else if (c.status === 'CLOSED') stats.closed++;
    });

    return res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAssignedComplaints, getAssignedComplaintById, updateStatus, resolveComplaint, getStaffStats };