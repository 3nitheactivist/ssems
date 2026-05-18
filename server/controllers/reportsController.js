const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

function buildSummary(project, latestRisk) {
  const vulns = project.vulnerabilities

  const countBy = (key, vals) =>
    vals.map(v => `  ${v.replace('_', ' ')}: ${vulns.filter(x => x[key] === v).length}`).join('\n')

  return [
    `Project: ${project.name}${project.version ? ` (v${project.version})` : ''}`,
    `Status:  ${project.status}`,
    '',
    'VULNERABILITY SUMMARY',
    `Total: ${vulns.length}`,
    '',
    'By Severity:',
    countBy('severity', ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']),
    '',
    'By Status:',
    countBy('status', ['OPEN', 'IN_PROGRESS', 'RESOLVED']),
    '',
    'RISK ASSESSMENT',
    `Risk Score:        ${latestRisk?.score?.toFixed(2) ?? 'N/A'}`,
    `Compliance Status: ${latestRisk?.complianceStatus ?? 'N/A'}`,
  ].join('\n')
}

async function getAllReports(req, res) {
  try {
    const reports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        project: { select: { id: true, name: true } },
        user:    { select: { id: true, name: true } },
      },
    })
    res.json(reports)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch reports' })
  }
}

async function getReportById(req, res) {
  try {
    const report = await prisma.report.findUnique({
      where: { id: req.params.id },
      include: {
        project: {
          include: {
            vulnerabilities: { orderBy: { createdAt: 'desc' } },
            riskScores:      { orderBy: { calculatedAt: 'desc' }, take: 1 },
          },
        },
        user: { select: { id: true, name: true, email: true } },
      },
    })
    if (!report) return res.status(404).json({ error: 'Report not found' })
    res.json(report)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch report' })
  }
}

async function generateReport(req, res) {
  const { projectId } = req.body
  if (!projectId) return res.status(400).json({ error: 'projectId is required' })

  try {
    const project = await prisma.softwareProject.findUnique({
      where: { id: projectId },
      include: {
        vulnerabilities: true,
        riskScores: { orderBy: { calculatedAt: 'desc' }, take: 1 },
      },
    })
    if (!project) return res.status(404).json({ error: 'Project not found' })

    const latestRisk = project.riskScores[0] ?? null
    const summary    = buildSummary(project, latestRisk)

    const report = await prisma.report.create({
      data: { projectId, generatedBy: req.user.id, summary },
      include: {
        project: { select: { id: true, name: true } },
        user:    { select: { id: true, name: true } },
      },
    })
    res.status(201).json(report)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to generate report' })
  }
}

async function deleteReport(req, res) {
  try {
    await prisma.report.delete({ where: { id: req.params.id } })
    res.json({ message: 'Report deleted' })
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Report not found' })
    console.error(err)
    res.status(500).json({ error: 'Failed to delete report' })
  }
}

module.exports = { getAllReports, getReportById, generateReport, deleteReport }
