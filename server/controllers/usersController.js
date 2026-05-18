const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function getAllUsers(req, res) {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'asc' },
      select: {
        id:        true,
        name:      true,
        email:     true,
        role:      true,
        createdAt: true,
        _count: { select: { reports: true } },
      },
    })
    res.json(users)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch users' })
  }
}

async function updateUserRole(req, res) {
  const { role } = req.body
  if (!['ADMIN', 'ANALYST'].includes(role)) {
    return res.status(400).json({ error: 'role must be ADMIN or ANALYST' })
  }
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot change your own role' })
  }
  try {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data:  { role },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    })
    res.json(user)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'User not found' })
    console.error(err)
    res.status(500).json({ error: 'Failed to update role' })
  }
}

async function deleteUser(req, res) {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own account' })
  }
  try {
    await prisma.user.delete({ where: { id: req.params.id } })
    res.json({ message: 'User deleted' })
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'User not found' })
    console.error(err)
    res.status(500).json({ error: 'Failed to delete user' })
  }
}

module.exports = { getAllUsers, updateUserRole, deleteUser }
