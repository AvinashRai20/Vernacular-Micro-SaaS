const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const postRoutes = require('./routes/posts');
const categoryRoutes = require('./routes/categories');
const commentRoutes = require('./routes/comments');
const notificationRoutes = require('./routes/notifications');
const Category = require('./models/Category');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve profile uploads static folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection status tracker
let isDbConnected = false;

// Seed Categories helper
const seedCategories = async() => {
    const defaultCategories = ['Education', 'News', 'Technology', 'Business', 'Entertainment'];
    try {
        for (const name of defaultCategories) {
            await Category.findOneAndUpdate({ name }, { name }, { upsert: true, new: true });
        }
        console.log('Default categories verified/seeded successfully');
    } catch (error) {
        console.error('Error seeding categories:', error);
    }
};

// Database connection configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vernacular-microsaas';

mongoose.connect(MONGODB_URI)
    .then(async() => {
        console.log('MongoDB Connected successfully!');
        isDbConnected = true;

        // Seed categories on successful connect
        await seedCategories();
    })
    .catch(err => {
        console.error('*** MongoDB Connection Warning ***');
        console.error('Could not connect to MongoDB:', err.message);
        console.error('The server will remain online, but database operations will fail.');
        console.error('Please make sure your MongoDB service is running (e.g. run "mongod" or start MongoDB Service).');
        console.error('**********************************');
    });

// Setup uploads folder on launch
const uploadsPath = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath);
}

// Database integrity check middleware
app.use((req, res, next) => {
    if (!isDbConnected && req.path.startsWith('/api')) {
        // Fallback for categories fetching so the UI can still load filter buttons
        if (req.path === '/api/categories' && req.method === 'GET') {
            const defaultCategories = ['Education', 'News', 'Technology', 'Business', 'Entertainment'];
            return res.json(defaultCategories.map(name => ({ name })));
        }

        // Error block for other transactions
        return res.status(503).json({
            message: 'Database is currently offline. Please ensure MongoDB is running on your system.'
        });
    }
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/notifications', notificationRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error('Unhandled server error:', err.stack);
    res.status(500).json({ message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});