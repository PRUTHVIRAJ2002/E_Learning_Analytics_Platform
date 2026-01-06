const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: String,
    email: String,
    progress: Number,
    dailyActivity: { type: [Number], default: [0,0,0,0,0,0,0] } // 7 din ka activity
});

module.exports = mongoose.model('Student', studentSchema);
