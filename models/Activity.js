const mongoose = require("mongoose");

const ActivitySchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },

    // Daily login count OR action count
    dailyActivity: {
        type: [Number],   // Example: [2, 0, 5, 3, 1, 0, 0]
        default: [0, 0, 0, 0, 0, 0, 0]
    },

    // Optional: device/browser tracking
    device: {
        type: String,
        default: "Unknown"
    },

    lastActiveDate: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Activity", ActivitySchema);
