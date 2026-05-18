const express = require('express')
const router = express.Router()
const requireRole = require('../middleware/role')
const {
  getAllVulnerabilities,
  getVulnerabilityById,
  createVulnerability,
  updateVulnerability,
  deleteVulnerability,
} = require('../controllers/vulnerabilitiesController')

router.get('/',      getAllVulnerabilities)
router.get('/:id',   getVulnerabilityById)
router.post('/',     createVulnerability)
router.put('/:id',   updateVulnerability)
router.delete('/:id', requireRole('ADMIN'), deleteVulnerability)

module.exports = router
