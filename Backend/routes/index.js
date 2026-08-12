const express = require('express');
const authRoutes = require('./authRoutes');
const complaintRoutes = require('./complaintRoutes');
const adminRoutes = require('./adminRoutes');
const staffRoutes = require('./staffRoutes');
const categoryRoutes = require('./categoryRoutes');
const commentRoutes = require('./commentRoutes');
const notificationRoutes = require('./notificationRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/complaints', complaintRoutes);
router.use('/complaints', commentRoutes);
router.use('/admin', adminRoutes);
router.use('/staff', staffRoutes);
router.use('/categories', categoryRoutes);
router.use('/notifications', notificationRoutes);

module.exports = router;