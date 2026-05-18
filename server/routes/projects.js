const express = require('express')
const router = express.Router()
const requireRole = require('../middleware/role')
const {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectsController')

router.get('/',      getAllProjects)
router.get('/:id',   getProjectById)
router.post('/',     createProject)
router.put('/:id',   updateProject)
router.delete('/:id', requireRole('ADMIN'), deleteProject)

module.exports = router
