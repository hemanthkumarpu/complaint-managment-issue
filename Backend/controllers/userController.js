const bcrypt = require('bcryptjs');
const User = require('../models/User');

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  department: user.department,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const getAll = async (req, res, next) => {
  try {
    const { role, search, isActive } = req.query;
    const filter = {};

    if (role) {
      filter.role = role.toUpperCase();
    }

    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    let query = User.find(filter);

    if (search) {
      query = User.find({
        ...filter,
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ],
      });
    }

    const users = await query.select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ users: users.map(sanitizeUser) });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { name, email, password, phone, department, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email, and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      department,
      role: role || 'USER',
    });

    return res.status(201).json({ message: 'User created successfully', user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { name, phone, department, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone;
    if (department !== undefined) user.department = department;
    if (role) user.role = role;

    await user.save();
    return res.status(200).json({ message: 'User updated successfully', user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    let { isActive, status } = req.body;

    if (isActive === undefined && status !== undefined) {
      isActive = status === 'ACTIVE' || status === true || status === 'true';
    }

    if (isActive === undefined) {
      return res.status(400).json({ message: 'isActive or status is required' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ message: 'User status updated successfully', user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
};

const getStaff = async (req, res, next) => {
  try {
    const staffMembers = await User.find({ role: 'STAFF', isActive: true })
      .select('-password')
      .sort({ name: 1 });

    return res.status(200).json({ staff: staffMembers.map(sanitizeUser) });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, updateStatus, getStaff };
