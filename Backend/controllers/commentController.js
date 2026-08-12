const Comment = require('../models/Comment');
const Complaint = require('../models/Complaint');

const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    const complaintId = req.params.id;

    if (!text) {
      return res.status(400).json({ message: 'text is required' });
    }

    const complaint = await Complaint.findById(complaintId);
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
      complaint: complaintId,
      user: req.user._id,
      message: text.trim(),
    });

    const populatedComment = await comment.populate('user', 'name email role');

    return res.status(201).json({ message: 'Comment added successfully', comment: populatedComment });
  } catch (error) {
    next(error);
  }
};

const getComments = async (req, res, next) => {
  try {
    const complaintId = req.params.id;

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if user has access to this complaint
    if (req.user.role !== 'ADMIN' && String(complaint.createdBy) !== String(req.user._id)) {
      if (!complaint.assignedTo || String(complaint.assignedTo) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const comments = await Comment.find({ complaint: complaintId })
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
