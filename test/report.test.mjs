import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blank, sample, toMarkdown } from '../src/report.ts'

test('a blank report never marks manual checks passed', () => {
  const output = toMarkdown(blank())
  assert.match(output,/0 passed · 0 failed · 1 not run/)
  assert.match(output,/No automated evidence recorded/)
})

test('sample counts outcomes and separates manual and automated results', () => {
  const output = toMarkdown(sample())
  assert.match(output,/1 passed · 1 failed · 1 not run/)
  assert.match(output,/Chrome 143/)
  assert.match(output,/NVDA 2025\.3/)
  assert.match(output,/### Automated evidence \(separate\)\n\nSynthetic example/)
})

test('Markdown table entries do not introduce cells, rows or raw HTML', () => {
  const report = blank()
  report.checks[0].step = 'Try | tab\n<script>'
  report.checks[0].evidence = '[raw link] @name'
  const output = toMarkdown(report)
  assert.match(output,/Try &#124; tab &lt;script&gt;/)
  assert.match(output,/&#64;name/)
  assert.doesNotMatch(output,/<script>/)
  assert.equal(output.split('\n').filter(line => line.startsWith('| ')).length,3)
})
