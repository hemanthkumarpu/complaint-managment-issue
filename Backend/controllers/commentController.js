const Comment = require('../models/Comment');
const Complaint = require('../models/Complaint');
const { createNotification, notifyAdmins } = require('../utils/notification');
const { findComplaint } = require('../utils/complaintHelper');

const addComment = async (req, res, next) => {
  try {
    const { text, message } = req.body;
    const commentBody = (text || message || '').trim();
    const complaintId = req.params.id;

    if (!commentBody) {
      return res.status(400).json({ message: 'text is required' });
    }

    const complaint = await findComplaint(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if user has access to this complaint
    if (req.user.role !== 'ADMIN' && String(complaint.createdBy) !== String(req.user._id)) {
      if (!complaint.assignedTo || String(complaint.assignedTo) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const comment = await Comment.create({
      complaint: complaint._id,
      user: req.user._id,
      message: commentBody,
    });

    const populatedComment = await comment.populate('user', 'name email role');

    // Notify other parties
    const isCreator = String(complaint.createdBy) === String(req.user._id);
    if (isCreator) {
      if (complaint.assignedTo) {
        await createNotification({
          recipient: complaint.assignedTo,
          complaint: complaint._id,
          message: `New message on complaint "${complaint.title}" from ${req.user.name}`,
          type: 'COMMENT_ADDED',
        });
      } else {
        await notifyAdmins({
          complaint: complaint._id,
          message: `New comment on complaint "${complaint.title}" from user ${req.user.name}`,
          type: 'COMMENT_ADDED',
        });
      }
    } else {
      // Staff or Admin commented -> notify creator
      await createNotification({
        recipient: complaint.createdBy,
        complaint: complaint._id,
        message: `New comment on complaint "${complaint.title}" from ${req.user.name} (${req.user.role})`,
        type: 'COMMENT_ADDED',
      });
    }

    return res.status(201).json({ message: 'Comment added successfully', comment: populatedComment });
  } catch (error) {
    next(error);
  }
};

const getComments = async (req, res, next) => {
  try {
    const complaintId = req.params.id;

    const complaint = await findComplaint(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if user has access to this complaint
    if (req.user.role !== 'ADMIN' && String(complaint.createdBy) !== String(req.user._id)) {
      if (!complaint.assignedTo || String(complaint.assignedTo) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const comments = await Comment.find({ complaint: complaint._id })
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ comments });
  } catch (error) {
    next(error);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Only comment author or admin can delete
    if (req.user.role !== 'ADMIN' && String(comment.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Comment.findByIdAndDelete(req.params.commentId);
    return res.status(200).json({ message: 'Comment deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { addComment, getComments, deleteComment };
