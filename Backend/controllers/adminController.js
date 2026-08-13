const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { createNotification, notifyAdmins } = require('../utils/notification');
const { findComplaint } = require('../utils/complaintHelper');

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

    const complaint = await findComplaint(req.params.id);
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

    // Notify assigned staff
    await createNotification({
      recipient: staffUser._id,
      complaint: complaint._id,
      message: `You have been assigned to complaint: "${complaint.title}"`,
      type: 'COMPLAINT_ASSIGNED',
    });

    // Notify complaint creator
    await createNotification({
      recipient: complaint.createdBy,
      complaint: complaint._id,
      message: `Your complaint "${complaint.title}" has been assigned to ${staffUser.name}`,
      type: 'COMPLAINT_ASSIGNED',
    });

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

    const complaint = await findComplaint(req.params.id);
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

    const complaint = await findComplaint(req.params.id);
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

    // Notify creator of status change
    await createNotification({
      recipient: complaint.createdBy,
      complaint: complaint._id,
      message: `Your complaint "${complaint.title}" status changed to ${status.replace('_', ' ')}`,
      type: 'STATUS_CHANGED',
    });

    // If assigned to staff, notify staff as well
    if (complaint.assignedTo) {
      await createNotification({
        recipient: complaint.assignedTo,
        complaint: complaint._id,
        message: `Complaint "${complaint.title}" status changed to ${status.replace('_', ' ')}`,
        type: 'STATUS_CHANGED',
      });
    }

    return res.status(200).json({ message: 'Complaint status updated successfully', complaint });
  } catch (error) {
    next(error);
  }
};

const getAdminStats = async (req, res, next) => {
  try {
    const complaints = await Complaint.find()
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    const stats = {
      total: complaints.length,
      pending: 0,
      assigned: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0,
      reopened: 0,
      critical: 0,
      byStatus: {
        PENDING: 0,
        ASSIGNED: 0,
        IN_PROGRESS: 0,
        RESOLVED: 0,
        CLOSED: 0,
        REOPENED: 0,
      },
      byPriority: {
        LOW: 0,
        MEDIUM: 0,
        HIGH: 0,
        CRITICAL: 0,
      },
      byCategory: {},
      overTime: [],
    };

    complaints.forEach((c) => {
      // Status counts
      if (c.status === 'PENDING') stats.pending++;
      else if (c.status === 'ASSIGNED') stats.assigned++;
      else if (c.status === 'IN_PROGRESS') stats.inProgress++;
      else if (c.status === 'RESOLVED') stats.resolved++;
      else if (c.status === 'CLOSED') stats.closed++;
      else if (c.status === 'REOPENED') stats.reopened++;

      if (c.priority === 'CRITICAL') stats.critical++;

      // By status
      if (stats.byStatus[c.status] !== undefined) stats.byStatus[c.status]++;
      // By priority
      if (stats.byPriority[c.priority] !== undefined) stats.byPriority[c.priority]++;
      // By category
      stats.byCategory[c.category] = (stats.byCategory[c.category] || 0) + 1;
    });

    // Format byCategory for Recharts (array of { name, value })
    stats.byCategory = Object.keys(stats.byCategory).map((catName) => ({
      name: catName,
      value: stats.byCategory[catName],
    }));

    // Format overTime (last 7 days)
    const dates = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      dates[dateStr] = 0;
    }

    complaints.forEach((c) => {
      const dateStr = new Date(c.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      if (dates[dateStr] !== undefined) {
        dates[dateStr]++;
      }
    });

    stats.overTime = Object.keys(dates).map((dateStr) => ({
      date: dateStr,
      complaints: dates[dateStr],
    }));

    return res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllComplaints, assignComplaint, updatePriority, updateComplaintStatus, getAdminStats };