export const meta = {
  name: 'security-audit',
  description: 'Audit keamanan sistem: Auth, Payment, SQL Injection, Auth Bypass',
  phases: [
    { title: 'Scan', detail: 'Pindai kerentanan' },
    { title: 'Report', detail: 'Laporkan temuan' }
  ]
}

phase('Scan')
const scan = await agent('Lakukan audit keamanan pada backend/src/routes dan backend/src/db.js. Fokus pada: SQL Injection, JWT handling, dan Midtrans webhook security.', { 
  label: 'security-scanner',
  agentType: 'code-reviewer'
})

phase('Report')
log('Audit selesai. Temuan:')
log(scan)

return { status: 'complete', findings: scan }
