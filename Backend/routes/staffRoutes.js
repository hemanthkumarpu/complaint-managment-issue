const express = require('express');
const { getAssignedComplaintById, getAssignedComplaints, resolveComplaint, updateStatus, getStaffStats } = require('../controllers/staffController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('STAFF', 'ADMIN'));

router.get('/stats', getStaffStats);
router.get('/stats/:staffId', getStaffStats);
router.get('/complaints', getAssignedComplaints);
router.get('/complaints/:id', getAssignedComplaintById);
router.put('/complaints/:id/status', updateStatus);
router.put('/complaints/:id/resolve', resolveComplaint);

module.exports = router;