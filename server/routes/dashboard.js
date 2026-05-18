const express = require('express')
const router = express.Router()
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

router.get('/stats', async (req, res) => {
  try {
    const [
      projectCount,
      vulnerabilityCount,
      reportCount,
      bySeverity,
      byStatus,
      recentProjects,
      recentVulnerabilities,
    ] = await Promise.all([
      prisma.softwareProject.count(),
      prisma.vulnerability.count(),
      prisma.report.count(),
      prisma.vulnerability.groupBy({ by: ['severity'], _count: { severity: true } }),
      prisma.vulnerability.groupBy({ by: ['status'], _count: { status: true } }),
      prisma.softwareProject.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, status: true, createdAt: true },
      }),
      prisma.vulnerability.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          severity: true,
          status: true,
          project: { select: { name: true } },
        },
      }),
    ])

    const severityMap = Object.fromEntries(
      bySeverity.map(s => [s.severity, s._count.severity])
    )
    const statusMap = Object.fromEntries(
      byStatus.map(s => [s.status, s._count.status])
    )

    res.json({
      projectCount,
      vulnerabilityCount,
      reportCount,
      criticalCount: (severityMap.CRITICAL || 0) + (severityMap.HIGH || 0),
      bySeverity: severityMap,
      byStatus: statusMap,
      recentProjects,
      recentVulnerabilities,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to load dashboard stats' })
  }
})

module.exports = router
