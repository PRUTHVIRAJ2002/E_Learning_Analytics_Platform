const Student = require("../models/Student");
const Activity = require("../models/Activity");
const fs = require("fs");

// Simple AI-like risk prediction
function getRiskStatus(progress) {
    if (progress >= 70) return "On Track";
    if (progress >= 40) return "At Risk";
    return "Critical";
}
exports.getAnalytics = async (req, res) => {
    try {
        let students = await Student.find({});
        let activities = await Activity.find({}).populate("studentId");

        const analyticsData = students.map((student) => {
            const activityRecord = activities.find(
                (a) => a.studentId._id.toString() === student._id.toString()
            );

            return {
                name: student.name,
                progress: student.progress,
                risk: getRiskStatus(student.progress),
                dailyActivity: activityRecord ? activityRecord.dailyActivity : [0,0,0,0,0,0,0]
            };
        });

        res.render("analytics", { data: analyticsData, user: req.session.user });

    } catch (err) {
        res.status(500).send("Analytics fetch error");
    }
};


// Download CSV Report
exports.downloadReport = async (req, res) => {
    try {
        const students = await Student.find({});

        const header = "Student,Progress,Risk Status\n";
        let rows = "";

        students.forEach((s) => {
            rows += `${s.name},${s.progress},${getRiskStatus(s.progress)}\n`;
        });

        const csvData = header + rows;
        fs.writeFileSync("./exports/analytics_report.csv", csvData);

        res.download("./exports/analytics_report.csv");
    } catch (err) {
        res.status(500).send("Error generating report");
    }
};
