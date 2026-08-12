const express = require('express');
const { createComplaint, deleteComplaint, getComplaintById, getMyComplaints, updateComplaint, acceptResolution, rejectResolution } = require('../controllers/complaintController');
const { assignComplaint, updatePriority, updateComplaintStatus, getAdminStats } = require('../controllers/adminController');
const { updateStatus, resolveComplaint, getStaffStats } = require('../controllers/staffController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/', protect, upload.array('attachments', 5), createComplaint);
router.get('/my', protect, getMyComplaints);
router.get('/admin-stats', protect, getAdminStats);
router.get('/staff-stats/:staffId', protect, getStaffStats);
router.put('/:id/accept', protect, acceptResolution);
router.put('/:id/reject', protect, rejectResolution);
router.put('/:id/assign', protect, assignComplaint);
router.put('/:id/priority', protect, updatePriority);
router.put('/:id/status', protect, updateComplaintStatus);
router.put('/:id/progress', protect, (req, res, next) => {
  req.body.status = 'IN_PROGRESS';
  return updateStatus(req, res, next);
});
router.put('/:id/resolve', protect, resolveComplaint);
router.get('/:id', protect, getComplaintById);
router.put('/:id', protect, upload.array('attachments', 5), updateComplaint);
router.delete('/:id', protect, deleteComplaint);

module.exports = router;