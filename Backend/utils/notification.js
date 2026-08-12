const Notification = require('../models/Notification');
const User = require('../models/User');

const createNotification = async ({ recipient, complaint, message, type }) => {
  try {
    if (recipient) {
      await Notification.create({
        recipient,
        complaint: complaint || null,
        message,
        type,
      });
    }
  } catch (error) {
    console.error('Failed to create notification:', error);
  }
};

const notifyAdmins = async ({ complaint, message, type }) => {
  try {
    const admins = await User.find({ role: 'ADMIN', isActive: true });
    const notifications = admins.map((admin) => ({
      recipient: admin._id,
      complaint: complaint || null,
      message,
      type,
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }
  } catch (error) {
    console.error('Failed to notify admins:', error);
  }
};

module.exports = { createNotification, notifyAdmins };
