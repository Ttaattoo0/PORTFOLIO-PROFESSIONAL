const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    role: { type: String, required: true },
    description: { type: String, required: true },
    tags: [String],
    dateCompleted: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', ProjectSchema);