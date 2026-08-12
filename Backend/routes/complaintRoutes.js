const express = require('express');
const { createComplaint, deleteComplaint, getComplaintById, getMyComplaints, updateComplaint } = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/', protect, upload.array('attachments', 5), createComplaint);
router.get('/my', protect, getMyComplaints);
router.get('/:id', protect, getComplaintById);
router.put('/:id', protect, upload.array('attachments', 5), updateComplaint);
router.delete('/:id', protect, deleteComplaint);

module.exports = router;