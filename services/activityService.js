const Activity = require("../models/Activity");

// Update daily activity for a student
exports.updateDailyActivity = async (studentId) => {
    let activity = await Activity.findOne({ studentId });

    // If no activity exists, create default
    if (!activity) {
        activity = await Activity.create({
            studentId,
            dailyActivity: [0, 0, 0, 0, 0, 0, 0]
        });
    }

    // Increase today's count (0 → Monday ... 6 → Sunday)
    const todayIndex = new Date().getDay(); 
    activity.dailyActivity[todayIndex] += 1;

    activity.lastActiveDate = new Date();
    await activity.save();

    return activity;
};

// Get activity data merged with students
exports.getActivityForStudent = async (studentId) => {
    return await Activity.findOne({ studentId });
};

// Reset weekly activity (optional)
exports.resetWeeklyActivity = async () => {
    const all = await Activity.find({});
    all.forEach(async (rec) => {
        rec.dailyActivity = [0,0,0,0,0,0,0];
        await rec.save();
    });
    return true;
};
