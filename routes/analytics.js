const express = require("express");
const router = express.Router();

const {
    getAnalytics,
    downloadReport
} = require("../controllers/analyticsController");

// Dashboard Page
router.get("/", getAnalytics);

// Download CSV Report
router.get("/download", downloadReport);

module.exports = router;
