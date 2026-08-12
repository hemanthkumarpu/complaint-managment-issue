const Category = require('../models/Category');

const getAll = async (req, res, next) => {
  try {
    const { includeInactive } = req.query;
    const filter = includeInactive === 'true' ? {} : { isActive: true };

    const categories = await Category.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({ categories });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'name is required' });
    }

    const existingCategory = await Category.findOne({ name: name.trim() });
    if (existingCategory) {
      return res.status(409).json({ message: 'Category already exists' });
    }

    const category = await Category.create({
      name: name.trim(),
      description,
    });

    return res.status(201).json({ message: 'Category created successfully', category });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (name) {
      const existingCategory = await Category.findOne({ name: name.trim(), _id: { $ne: req.params.id } });
      if (existingCategory) {
        return res.status(409).json({ message: 'Category with this name already exists' });
      }
      category.name = name.trim();
    }

    if (description !== undefined) {
      category.description = description;
    }

    await category.save();
    return res.status(200).json({ message: 'Category updated successfully', category });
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

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    return res.status(200).json({ message: 'Category status updated successfully', category });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    return res.status(200).json({ message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, create, update, updateStatus, deleteCategory };
