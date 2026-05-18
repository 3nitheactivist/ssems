const express = require('express')
const router = express.Router()
const requireRole = require('../middleware/role')
const { getAllUsers, updateUserRole, deleteUser } = require('../controllers/usersController')

router.get('/',         requireRole('ADMIN'), getAllUsers)
router.put('/:id/role', requireRole('ADMIN'), updateUserRole)
router.delete('/:id',   requireRole('ADMIN'), deleteUser)

module.exports = router
