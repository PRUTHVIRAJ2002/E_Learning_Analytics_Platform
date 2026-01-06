const fs = require("fs");
const Student = require("../models/Student");
const { getRiskStatus } = require("./analyticsService");

exports.generateCSV = async () => {
    const students = await Student.find({});

    const header = "Student,Progress(%),Risk Status\n";
    let rows = "";

    students.forEach(s => {
        rows += `${s.name},${s.progress},${getRiskStatus(s.progress)}\n`;
    });

    const filePath = "./exports/analytics_report.csv";
    fs.writeFileSync(filePath, header + rows);

    return filePath;
};
