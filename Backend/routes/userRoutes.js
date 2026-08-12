const express = require('express');
const { getAll, getById, create, update, updateStatus, getStaff } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('ADMIN'));

router.get('/', getAll);
router.get('/staff', getStaff);
router.get('/:id', getById);
router.post('/', create);
router.put('/:id', update);
router.put('/:id/status', updateStatus);

module.exports = router;
