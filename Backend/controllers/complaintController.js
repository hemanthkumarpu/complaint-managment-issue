const Complaint = require('../models/Complaint');
const { createNotification, notifyAdmins } = require('../utils/notification');
const { findComplaint, getComplaintQuery } = require('../utils/complaintHelper');

const canEditComplaint = (complaint, user) => {
  if (user.role === 'ADMIN') {
    return true;
  }

  if (!complaint.createdBy || String(complaint.createdBy._id || complaint.createdBy) !== String(user._id)) {
    return false;
  }

  return ['PENDING', 'REOPENED'].includes(complaint.status);
};

const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, priority, location } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'title, description, and category are required' });
    }

    const attachments = (req.files || []).map((file) => ({
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: `/uploads/${file.filename}`,
    }));

    const complaint = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      priority: priority || 'MEDIUM',
      location,
      createdBy: req.user._id,
      attachments,
    });

    await notifyAdmins({
      complaint: complaint._id,
      message: `New complaint registered: "${complaint.title}"`,
      type: 'COMPLAINT_CREATED',
    });

    return res.status(201).json({ message: 'Complaint created successfully', complaint });
  } catch (error) {
    next(error);
  }
};

const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ createdBy: req.user._id })
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ complaints });
  } catch (error) {
    next(error);
  }
};

const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await findComplaint(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (req.user.role !== 'ADMIN' && String(complaint.createdBy?._id) !== String(req.user._id)) {
      if (!complaint.assignedTo || String(complaint.assignedTo._id) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    return res.status(200).json({ complaint });
  } catch (error) {
    next(error);
  }
};

const updateComplaint = async (req, res, next) => {
  try {
    const complaint = await findComplaint(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (!canEditComplaint(complaint, req.user)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatableFields = ['title', 'description', 'category', 'location'];
    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        complaint[field] = req.body[field];
      }
    });

    if (req.files && req.files.length > 0) {
      const attachments = req.files.map((file) => ({
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: `/uploads/${file.filename}`,
      }));
      complaint.attachments.push(...attachments);
    }

    await complaint.save();
    return res.status(200).json({ message: 'Complaint updated successfully', complaint });
  } catch (error) {
    next(error);
  }
};

const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await findComplaint(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (!canEditComplaint(complaint, req.user)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Complaint.findOneAndDelete(getComplaintQuery(req.params.id));
    return res.status(200).json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const acceptResolution = async (req, res, next) => {
  try {
    const complaint = await findComplaint(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (String(complaint.createdBy) !== String(req.user._id) && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Access denied' });
    }

    complaint.status = 'CLOSED';
    await complaint.save();

    if (complaint.assignedTo) {
      await createNotification({
        recipient: complaint.assignedTo,
        complaint: complaint._id,
        message: `Resolution accepted for complaint "${complaint.title}". Ticket closed.`,
        type: 'STATUS_CHANGED',
      });
    }

    await notifyAdmins({
      complaint: complaint._id,
      message: `Complaint "${complaint.title}" has been closed.`,
      type: 'STATUS_CHANGED',
    });

    return res.status(200).json({ message: 'Complaint resolution accepted and closed', complaint });
  } catch (error) {
    next(error);
  }
};

const rejectResolution = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const complaint = await findComplaint(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (String(complaint.createdBy) !== String(req.user._id) && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Access denied' });
    }

    complaint.status = 'REOPENED';
    if (reason) {
      complaint.resolutionNote = `[REOPEN REASON]: ${reason}`;
    }
    await complaint.save();

    if (complaint.assignedTo) {
      await createNotification({
        recipient: complaint.assignedTo,
        complaint: complaint._id,
        message: `Resolution rejected for complaint "${complaint.title}". Ticket reopened. Reason: ${reason || 'Not specified'}`,
        type: 'REOPENED',
      });
    }

    await notifyAdmins({
      complaint: complaint._id,
      message: `Complaint "${complaint.title}" was REOPENED by user.`,
      type: 'REOPENED',
    });

    return res.status(200).json({ message: 'Complaint reopened successfully', complaint });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  acceptResolution,
  rejectResolution,
};