const express = require("express");
const router = express.Router();
const studentController = require("../controllers/studentController");

// list
router.get("/", studentController.getAllStudents);

// add
router.post("/add", studentController.addStudent);

// update page + update submit
router.get("/:id/update", studentController.getUpdateStudentPage);
router.post("/:id/update", studentController.updateStudent);

// delete
router.post("/:id/delete", studentController.deleteStudent);

// ✅ individual report page + download csv
router.get("/:id/report", studentController.getIndividualReportPage);
router.get("/:id/report/download", studentController.downloadIndividualReportCSV);

module.exports = router;
