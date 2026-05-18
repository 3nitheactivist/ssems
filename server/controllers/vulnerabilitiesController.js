const { PrismaClient } = require('@prisma/client')
const { recalculateRiskScore } = require('../utils/riskScore')

const prisma = new PrismaClient()

function parseCvss(value) {
  if (value === '' || value == null) return null
  const n = parseFloat(value)
  if (isNaN(n) || n < 0 || n > 10) return undefined // sentinel for invalid
  return n
}

async function getAllVulnerabilities(req, res) {
  try {
    const vulns = await prisma.vulnerability.findMany({
      orderBy: { createdAt: 'desc' },
      include: { project: { select: { id: true, name: true } } },
    })
    res.json(vulns)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch vulnerabilities' })
  }
}

async function getVulnerabilityById(req, res) {
  try {
    const vuln = await prisma.vulnerability.findUnique({
      where: { id: req.params.id },
      include: { project: { select: { id: true, name: true } } },
    })
    if (!vuln) return res.status(404).json({ error: 'Vulnerability not found' })
    res.json(vuln)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch vulnerability' })
  }
}

async function createVulnerability(req, res) {
  const { projectId, title, description, severity, status, cvssScore } = req.body
  if (!projectId) return res.status(400).json({ error: 'projectId is required' })
  if (!title?.trim()) return res.status(400).json({ error: 'title is required' })

  const parsedCvss = parseCvss(cvssScore)
  if (parsedCvss === undefined) {
    return res.status(400).json({ error: 'cvssScore must be between 0 and 10' })
  }

  try {
    const vulnerability = await prisma.vulnerability.create({
      data: {
        projectId,
        title: title.trim(),
        description: description || null,
        severity: severity || 'LOW',
        status: status || 'OPEN',
        cvssScore: parsedCvss,
      },
    })
    await recalculateRiskScore(projectId)
    res.status(201).json(vulnerability)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to create vulnerability' })
  }
}

async function updateVulnerability(req, res) {
  const { title, description, severity, status, cvssScore } = req.body

  const parsedCvss = cvssScore !== undefined ? parseCvss(cvssScore) : 'skip'
  if (parsedCvss === undefined) {
    return res.status(400).json({ error: 'cvssScore must be between 0 and 10' })
  }

  try {
    const existing = await prisma.vulnerability.findUnique({
      where: { id: req.params.id },
      select: { projectId: true },
    })
    if (!existing) return res.status(404).json({ error: 'Vulnerability not found' })

    const vuln = await prisma.vulnerability.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description }),
        ...(severity !== undefined && { severity }),
        ...(status !== undefined && { status }),
        ...(parsedCvss !== 'skip' && { cvssScore: parsedCvss }),
      },
    })
    await recalculateRiskScore(existing.projectId)
    res.json(vuln)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Vulnerability not found' })
    console.error(err)
    res.status(500).json({ error: 'Failed to update vulnerability' })
  }
}

async function deleteVulnerability(req, res) {
  try {
    const existing = await prisma.vulnerability.findUnique({
      where: { id: req.params.id },
      select: { projectId: true },
    })
    if (!existing) return res.status(404).json({ error: 'Vulnerability not found' })

    await prisma.vulnerability.delete({ where: { id: req.params.id } })
    await recalculateRiskScore(existing.projectId)
    res.json({ message: 'Vulnerability deleted' })
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Vulnerability not found' })
    console.error(err)
    res.status(500).json({ error: 'Failed to delete vulnerability' })
  }
}

module.exports = {
  getAllVulnerabilities,
  getVulnerabilityById,
  createVulnerability,
  updateVulnerability,
  deleteVulnerability,
}
