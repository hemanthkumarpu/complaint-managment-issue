const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const routes = require('./routes');
const User = require('./models/User');
const Category = require('./models/Category');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

const app = express();
const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || '*',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

const seedDemoUsers = async () => {
  const demoUsers = [
    { name: 'System Admin', email: 'admin@test.com', password: 'admin123', role: 'ADMIN' },
    { name: 'John Staff', email: 'staff@test.com', password: 'staff123', role: 'STAFF' },
    { name: 'Regular User', email: 'user@test.com', password: 'user123', role: 'USER' },
  ];

  for (const userData of demoUsers) {
    const normalizedEmail = userData.email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });

    if (!existing) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      await User.create({
        name: userData.name,
        email: normalizedEmail,
        password: hashedPassword,
        role: userData.role,
        isActive: true,
      });
    } else {
      existing.name = existing.name || userData.name;
      existing.role = existing.role || userData.role;
      existing.isActive = true;
      await existing.save();
    }
  }
};

const seedDemoCategories = async () => {
  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    const initialCategories = [
      { name: 'IT & Software', description: 'Technical, hardware, software and network issues' },
      { name: 'Facilities & Maintenance', description: 'Office space, furniture, lighting, plumbing, HVAC' },
      { name: 'Human Resources', description: 'Payroll, workplace environment, policy inquiries' },
      { name: 'General Inquiry', description: 'Miscellaneous complaints and service requests' },
    ];
    await Category.insertMany(initialCategories);
  }
};

const startServer = async () => {
  try {
    await connectDB();
    await seedDemoUsers();
    await seedDemoCategories();
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };