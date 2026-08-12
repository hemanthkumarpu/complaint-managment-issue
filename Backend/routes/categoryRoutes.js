const express = require('express');
const { getAll, create, update, updateStatus, deleteCategory } = require('../controllers/categoryController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/', getAll);

router.use(protect, authorizeRoles('ADMIN'));

router.post('/', create);
router.put('/:id', update);
router.put('/:id/status', updateStatus);
router.delete('/:id', deleteCategory);

module.exports = router;
