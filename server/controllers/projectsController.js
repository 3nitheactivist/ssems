const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function getAllProjects(req, res) {
  try {
    const projects = await prisma.softwareProject.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { vulnerabilities: true } },
        riskScores: { orderBy: { calculatedAt: 'desc' }, take: 1 },
      },
    })
    res.json(projects)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch projects' })
  }
}

async function getProjectById(req, res) {
  try {
    const project = await prisma.softwareProject.findUnique({
      where: { id: req.params.id },
      include: {
        vulnerabilities: { orderBy: { createdAt: 'desc' } },
        riskScores: { orderBy: { calculatedAt: 'desc' }, take: 1 },
      },
    })
    if (!project) return res.status(404).json({ error: 'Project not found' })
    res.json(project)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch project' })
  }
}

async function createProject(req, res) {
  const { name, description, version, status } = req.body
  if (!name?.trim()) return res.status(400).json({ error: 'Name is required' })

  try {
    const project = await prisma.softwareProject.create({
      data: {
        name: name.trim(),
        description: description || null,
        version: version || null,
        status: status || 'ACTIVE',
        createdBy: req.user.id,
        riskScores: {
          create: { score: 0, complianceStatus: 'WARNING' },
        },
      },
      include: {
        _count: { select: { vulnerabilities: true } },
        riskScores: { orderBy: { calculatedAt: 'desc' }, take: 1 },
      },
    })
    res.status(201).json(project)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to create project' })
  }
}

async function updateProject(req, res) {
  const { name, description, version, status } = req.body
  try {
    const project = await prisma.softwareProject.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && { description }),
        ...(version !== undefined && { version }),
        ...(status !== undefined && { status }),
      },
    })
    res.json(project)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Project not found' })
    console.error(err)
    res.status(500).json({ error: 'Failed to update project' })
  }
}

async function deleteProject(req, res) {
  try {
    await prisma.$transaction([
      prisma.vulnerability.deleteMany({ where: { projectId: req.params.id } }),
      prisma.riskScore.deleteMany({ where: { projectId: req.params.id } }),
      prisma.report.deleteMany({ where: { projectId: req.params.id } }),
      prisma.softwareProject.delete({ where: { id: req.params.id } }),
    ])
    res.json({ message: 'Project deleted' })
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Project not found' })
    console.error(err)
    res.status(500).json({ error: 'Failed to delete project' })
  }
}

module.exports = { getAllProjects, getProjectById, createProject, updateProject, deleteProject }
