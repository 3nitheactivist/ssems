const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function recalculateRiskScore(projectId) {
  const vulns = await prisma.vulnerability.findMany({
    where: { projectId },
    select: { cvssScore: true, severity: true },
  })

  const withCvss = vulns.filter(v => v.cvssScore != null)
  const score = withCvss.length > 0
    ? withCvss.reduce((sum, v) => sum + v.cvssScore, 0) / withCvss.length
    : 0

  const hasCritical = vulns.some(v => v.severity === 'CRITICAL')
  let complianceStatus = 'WARNING'
  if (hasCritical || score >= 7.0) complianceStatus = 'FAIL'
  else if (vulns.length > 0 && score < 4.0) complianceStatus = 'PASS'

  await prisma.riskScore.create({
    data: { projectId, score, complianceStatus },
  })
}

module.exports = { recalculateRiskScore }
