export const meta = {
  name: 'feature-dev',
  description: 'Workflow untuk pengembangan fitur baru: Design -> Implement -> Review -> Verify',
  phases: [
    { title: 'Design', detail: 'Merancang arsitektur dan skema data' },
    { title: 'Implement', detail: 'Menulis kode backend dan frontend' },
    { title: 'Review', detail: 'Review kode berdasarkan CLAUDE.md dan best practices' },
    { title: 'Verify', detail: 'Verifikasi dengan test' }
  ]
}

const featureReq = args || 'Fitur belum ditentukan';

// Phase 1: Design
phase('Design')
const design = await agent(`Buat rencana implementasi untuk fitur: ${featureReq}.
Pertimbangkan:
1. Perubahan skema DB di backend/src/db.js
2. Endpoint API baru di backend/src/routes/
3. Komponen UI di frontend/src/
Gunakan skill architect-review.`, { label: 'architect' })

// Phase 2: Implement
phase('Implement')
const implementation = await agent(`Implementasikan fitur berdasarkan desain ini: ${design}.
Pastikan mengikuti pola yang sudah ada dan TypeScript strict (jika ada TS).
Gunakan skill nodejs-backend-patterns dan frontend-developer.`, { label: 'developer' })

// Phase 3: Review
phase('Review')
const review = await agent(`Lakukan code review pada perubahan berikut: ${implementation}.
Gunakan skill code-reviewer dan pastikan kepatuhan terhadap CLAUDE.md.`, { label: 'reviewer', schema: {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'string' } },
    isApproved: { type: 'boolean' }
  },
  required: ['findings', 'isApproved']
}})

// Phase 4: Verify
phase('Verify')
if (!review.isApproved) {
  log('Review ditolak. Memperbaiki temuan...')
  await agent(`Perbaiki temuan review berikut: ${review.findings.join(', ')}`, { label: 'fixer' })
}

await agent('Jalankan test terkait fitur baru ini.', { label: 'tester' })

log('Feature development complete!')
return { status: 'success', feature: featureReq }
