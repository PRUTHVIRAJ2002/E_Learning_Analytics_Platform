const Student = require("../models/Student");
const Activity = require("../models/Activity");

exports.getRiskStatus = (progress) => {
    if (progress >= 70) return "On Track";
    if (progress >= 40) return "At Risk";
    return "Critical";
};

exports.buildAnalyticsData = async () => {
    const students = await Student.find({});
    const activities = await Activity.find({}).populate("studentId");

    let analyticsData = [];

    students.forEach(student => {
        const record = activities.find(
            a => a.studentId && a.studentId._id.toString() === student._id.toString()
        );

        analyticsData.push({
            name: student.name,
            progress: student.progress,
            risk: exports.getRiskStatus(student.progress),
            dailyActivity: record ? record.dailyActivity : [0,0,0,0,0,0,0]
        });
    });

    return analyticsData;
};
