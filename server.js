require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');

const Project = require('./models/Project');
const Contact = require('./models/Contact');

const app = express();

// ==========================================
// 1. SECURITY & MIDDLEWARE
// ==========================================
// Helmet protects against known web vulnerabilities by setting HTTP headers
app.use(helmet({
    contentSecurityPolicy: false, // Disabled temporarily to allow Three.js CDNs
}));

// Morgan logs HTTP requests to the console for easy debugging
app.use(morgan('dev'));

// Rate Limiting: Prevents brute-force or spam attacks on your API
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { error: 'Too many requests from this IP, please try again later.' }
});

app.use(cors());
app.use(express.json({ limit: '10kb' })); // Limit body payload to prevent payload attacks
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// 2. DATABASE CONNECTION
// ==========================================
mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000 // Timeout after 5s instead of hanging
})
.then(() => console.log('✅ MongoDB Securely Connected'))
.catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    process.exit(1); // Exit process if DB fails
});

// ==========================================
// 3. API ROUTES
// ==========================================

// Apply rate limiting specifically to the contact route to prevent spam
app.post('/api/contact', apiLimiter, async (req, res, next) => {
    try {
        const { name, email, message } = req.body;
        
        // Basic backend validation
        if (!name || !email || !message) {
            return res.status(400).json({ success: false, error: 'All fields are required.' });
        }

        const newContact = new Contact({ name, email, message });
        await newContact.save();
        
        res.status(201).json({ success: true, message: 'Encrypted message saved to database.' });
    } catch (err) {
        next(err); // Pass to global error handler
    }
});

app.get('/api/projects', async (req, res, next) => {
    try {
        const projects = await Project.find().sort({ dateCompleted: -1 });
        res.status(200).json(projects);
    } catch (err) {
        next(err);
    }
});

// ==========================================
// 4. GLOBAL ERROR HANDLING & ROUTING
// ==========================================
// Serve frontend routing (Updated for Express 5)
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
// Global Error Catch Middleware
app.use((err, req, res, next) => {
    console.error(`[ERROR] ${err.stack}`);
    res.status(500).json({
        success: false,
        error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server active on port ${PORT}`);
});