export type Status = 'Pass' | 'Fail' | 'Not run'
export type Check = { id: number; step: string; status: Status; evidence: string }
export type Report = {
  title: string; preview: string; commit: string; date: string;
  os: string; browser: string; reader: string; checks: Check[]; automated: string
}

export const blank = (): Report => ({
  title: '', preview: '', commit: '', date: '', os: '', browser: '', reader: '',
  checks: [{ id: 1, step: '', status: 'Not run', evidence: '' }], automated: ''
})

export const sample = (): Report => ({
  title: 'Trail Finder card review', preview: 'https://example.test/preview', commit: 'a1b2c3d',
  date: '2026-12-01', os: 'Windows 11', browser: 'Chrome 143',
  reader: 'NVDA 2025.3', automated: 'Synthetic example: 5 Chromium checks passed.',
  checks: [
    { id: 1, step: 'Navigate by headings to Trail details.', status: 'Pass', evidence: 'Announced as heading level 2.' },
    { id: 2, step: 'Tab to View details and press Enter.', status: 'Fail', evidence: 'Focus remained on the trigger after opening.' },
    { id: 3, step: 'Check the gallery image names.', status: 'Not run', evidence: '' }
  ]
})

const entities: Record<string, string> = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '|':'&#124;', '@':'&#64;' }

function inline(raw: string): string {
  return raw.trim().split(/\r?\n/).map(line => line
    .replace(/[\\`*_{}\[\]()~#]/g, c => '\\' + c)
    .replace(/[&<>|@]/g, c => entities[c])
  ).join(' ')
}

export function toMarkdown(report: Report): string {
  const count = (status: Status) => report.checks.filter(row => row.status === status).length
  const lines = [
    `## ${inline(report.title) || 'Screen-reader test report'}`, '',
    `- Preview: ${inline(report.preview) || 'Not provided'}`,
    `- Commit: ${inline(report.commit) || 'Not provided'}`,
    `- Test date: ${inline(report.date) || 'Not provided'}`, '',
    '### Manual screen-reader checks', '',
    `- OS: ${inline(report.os) || 'Not recorded'}`,
    `- Browser and version: ${inline(report.browser) || 'Not recorded'}`,
    `- Screen reader and version: ${inline(report.reader) || 'Not recorded'}`, '',
    `**${count('Pass')} passed · ${count('Fail')} failed · ${count('Not run')} not run**`, '',
    '| Step | Result | Observation |',
    '| --- | --- | --- |',
    ...report.checks.map(row => `| ${inline(row.step) || 'Not specified'} | ${row.status} | ${inline(row.evidence) || '—'} |`),
    '', '### Automated evidence (separate)', '',
    inline(report.automated) || 'No automated evidence recorded.', '',
    '> Results apply only to the recorded environment and steps.', ''
  ]
  return lines.join('\n')
}
