const express = require('express')
const router = express.Router()
const requireRole = require('../middleware/role')
const {
  getAllReports,
  getReportById,
  generateReport,
  deleteReport,
} = require('../controllers/reportsController')

router.get('/',      getAllReports)
router.get('/:id',   getReportById)
router.post('/',     generateReport)
router.delete('/:id', requireRole('ADMIN'), deleteReport)

module.exports = router
