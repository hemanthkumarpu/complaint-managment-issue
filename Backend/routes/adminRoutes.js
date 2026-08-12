const express = require('express');
const { assignComplaint, getAllComplaints, updateComplaintStatus, updatePriority } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('ADMIN'));

router.get('/complaints', getAllComplaints);
router.put('/complaints/:id/assign', assignComplaint);
router.put('/complaints/:id/priority', updatePriority);
router.put('/complaints/:id/status', updateComplaintStatus);

module.exports = router;