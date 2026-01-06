const Student = require("../models/Student");
const Activity = require("../models/Activity");
const analyticsService = require("../services/analyticsService");

// ===== Student Page (list) =====
exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.render("student", { students });
  } catch (err) {
    console.error("getAllStudents error:", err);
    res.status(500).send("Server Error");
  }
};

// ===== Add Student =====
exports.addStudent = async (req, res) => {
  try {
    const { name, email, progress } = req.body;

    await Student.create({
      name,
      email,
      progress: Number(progress) || 0,
    });

    res.redirect("/students");
  } catch (err) {
    console.error("addStudent error:", err);
    res.status(500).send("Server Error");
  }
};

// ===== Update Page =====
exports.getUpdateStudentPage = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).send("Student not found");
    res.render("updateStudent", { student });
  } catch (err) {
    console.error("getUpdateStudentPage error:", err);
    res.status(500).send("Server Error");
  }
};

// =======================================================
// ✅ UPDATE STUDENT (REPLACE ONLY — OLD VALUE IS OVERWRITTEN)
// =======================================================
// ===== Update Student (REPLACE existing progress) =====
exports.updateStudent = async (req, res) => {
  try {
    const { name, email, progress } = req.body;

    const newProgress = Math.max(0, Math.min(100, Number(progress) || 0));

    await Student.findByIdAndUpdate(req.params.id, {
      name,
      email,
      progress: newProgress,
    });

    res.redirect("/students");
  } catch (err) {
    console.error("updateStudent error:", err);
    res.status(500).send("Server Error");
  }
};


// ===== Delete Student =====
exports.deleteStudent = async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    await Activity.deleteMany({ studentId: req.params.id });
    res.redirect("/students");
  } catch (err) {
    console.error("deleteStudent error:", err);
    res.status(500).send("Server Error");
  }
};

// =======================================================
// ✅ INDIVIDUAL STUDENT REPORT PAGE
// =======================================================
exports.getIndividualReportPage = async (req, res) => {
  try {
    const studentId = req.params.id;

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).send("Student not found");

    const activityDoc = await Activity.findOne({ studentId });

    const dailyActivity = Array.isArray(activityDoc?.dailyActivity)
      ? activityDoc.dailyActivity
      : [0, 0, 0, 0, 0, 0, 0];

    const risk = analyticsService.getRiskStatus(Number(student.progress) || 0);

    const report = {
      _id: student._id,
      name: student.name,
      email: student.email,
      progress: Number(student.progress) || 0,
      risk,
      dailyActivity,
    };

    res.render("studentReport", {
      student: { _id: report._id, name: report.name },
      report,
    });
  } catch (err) {
    console.error("getIndividualReportPage error:", err);
    res.status(500).send("Server Error");
  }
};

// =======================================================
// ✅ DOWNLOAD INDIVIDUAL STUDENT CSV
// =======================================================
exports.downloadIndividualReportCSV = async (req, res) => {
  try {
    const studentId = req.params.id;

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).send("Student not found");

    const activityDoc = await Activity.findOne({ studentId });
    const dailyActivity = Array.isArray(activityDoc?.dailyActivity)
      ? activityDoc.dailyActivity
      : [0, 0, 0, 0, 0, 0, 0];

    const risk = analyticsService.getRiskStatus(Number(student.progress) || 0);

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const header = ["Name", "Email", "Progress", "Risk", ...days].join(",");

    const row = [
      escapeCSV(student.name),
      escapeCSV(student.email),
      Number(student.progress) || 0,
      escapeCSV(risk),
      ...dailyActivity.map((n) => Number(n) || 0),
    ].join(",");

    const csv = `${header}\n${row}\n`;

    const safeName = String(student.name || "student")
      .replace(/[^a-z0-9_-]+/gi, "_")
      .toLowerCase();

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeName}_individual_report.csv"`
    );

    res.send(csv);
  } catch (err) {
    console.error("downloadIndividualReportCSV error:", err);
    res.status(500).send("Server Error");
  }
};

function escapeCSV(val) {
  const s = String(val ?? "");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}
