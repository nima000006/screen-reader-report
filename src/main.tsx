import { useId, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { blank, sample, toMarkdown, type Report, type Check, type Status } from './report.ts'
import './styles.css'

type FieldKey = Exclude<keyof Report, 'checks' | 'automated'>
const fields: Array<{key:FieldKey; label:string; hint:string; type?:string}> = [
  {key:'title',label:'Report title',hint:'Checkout dialog review'},
  {key:'preview',label:'Preview URL',hint:'https://example.test/preview',type:'url'},
  {key:'commit',label:'Commit',hint:'Git SHA or reference'},
  {key:'date',label:'Test date',hint:'',type:'date'},
  {key:'os',label:'Operating system',hint:'Windows 11'},
  {key:'browser',label:'Browser and version',hint:'Chrome 143'},
  {key:'reader',label:'Screen reader and version',hint:'NVDA 2025.3'}
]

function App() {
  const [report,setReport] = useState(blank)
  const [message,setMessage] = useState('')
  const preview = useRef<HTMLTextAreaElement>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const scope = useId()
  const nextId = useRef(2)
  const markdown = toMarkdown(report)
  const change = (key:FieldKey | 'automated', value:string) => setReport(previous => ({...previous, [key]:value}))
  const update = (id:number, patch:Partial<Check>) => setReport(previous => ({...previous, checks:previous.checks.map(row => row.id === id ? {...row,...patch} : row)}))
  const focusStep = (id:number) => requestAnimationFrame(() => document.getElementById(`${scope}-step-${id}`)?.focus())
  function add() {
    const id = nextId.current++
    setReport(previous => ({...previous,checks:[...previous.checks,{id,step:'',status:'Not run',evidence:''}]}))
    focusStep(id)
    setMessage('Check added.')
  }
  function remove(id:number) {
    const index = report.checks.findIndex(row => row.id === id)
    const target = report.checks[index+1]?.id ?? report.checks[index-1]?.id
    setReport(previous => ({...previous,checks:previous.checks.filter(row => row.id !== id)}))
    if (target !== undefined) focusStep(target)
    else addButton.current?.focus()
    setMessage('Check removed.')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown)
      setMessage('Markdown copied.')
    } catch {
      preview.current?.focus()
      preview.current?.select()
      setMessage('Automatic copy unavailable. The Markdown is selected; copy it manually or use Download.')
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([markdown],{type:'text/markdown;charset=utf-8'}))
    const link = document.createElement('a')
    link.href=url
    link.download='screen-reader-report.md'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url),1000)
    setMessage('Markdown download started.')
  }
  return (
    <main>
      <header className="hero">
        <p className="kicker">Accessibility workflow</p>
        <h1>Screen Reader Report</h1>
        <p>Turn manual test notes into a GitHub-ready report, without mixing up passes, failures, and checks you haven’t run.</p>
        <div className="actions">
          <button type="button" className="button secondary" onClick={() => {setReport(sample()); nextId.current=4; setMessage('Synthetic sample loaded.')}}>Load sample</button>
          <a className="button ghost" href="#markdown">Jump to Markdown</a>
        </div>
      </header>
      <p className="privacy">Runs entirely in your browser. The report is not stored; copy or download it before leaving.</p>
      <div className="workspace">
      <form aria-label="Report editor" onSubmit={event => event.preventDefault()}>
        <section className="panel" aria-labelledby="context-heading">
          <h2 id="context-heading"><span>01</span> Test context</h2>
          <div className="fields">{fields.map(field => <label key={field.key}>{field.label}
            <input type={field.type ?? 'text'} placeholder={field.hint} value={report[field.key]} onChange={event => change(field.key,event.target.value)}/>
          </label>)}</div>
        </section>
        <section className="panel" aria-labelledby="manual-heading">
          <h2 id="manual-heading"><span>02</span> Manual checks</h2>
          <p>Capture the action you took and what the screen reader announced or did.</p>
          {report.checks.map((row,index) => <fieldset key={row.id}>
            <legend>Check {index+1}</legend>
            <div className="fields">
              <label>Step<input id={`${scope}-step-${row.id}`} value={row.step} onChange={event => update(row.id,{step:event.target.value})} placeholder="Tab to the View details button"/></label>
              <label>Result<select value={row.status} onChange={event => update(row.id,{status:event.target.value as Status})}>
                <option>Not run</option><option>Pass</option><option>Fail</option>
              </select></label>
              <label className="wide">Observation <span className="optional">(optional)</span><textarea rows={2} value={row.evidence} onChange={event => update(row.id,{evidence:event.target.value})}/></label>
            </div>
            {report.checks.length > 1 && <button className="remove" type="button" aria-label={`Remove check ${index+1}`} onClick={() => remove(row.id)}>Remove check</button>}
          </fieldset>)}
          <button className="button secondary" type="button" ref={addButton} onClick={add}>+ Add check</button>
        </section>
        <section className="panel" aria-labelledby="automated-heading">
          <h2 id="automated-heading"><span>03</span> Automated evidence</h2>
          <p>Record CI, axe, or browser checks here. These are not manual screen-reader results.</p>
          <label>Automated checks or CI link <span className="optional">(optional)</span><textarea rows={3} value={report.automated} onChange={event => change('automated',event.target.value)}/></label>
        </section>
      </form>
      <section id="markdown" className="panel preview" aria-labelledby="output-heading">
        <h2 id="output-heading">Markdown preview</h2>
        <p>Paste this into a GitHub pull request or comment when you are ready.</p>
        <textarea readOnly aria-label="Generated Markdown" value={markdown} ref={preview}/>
        <div className="actions">
          <button className="button primary" type="button" onClick={copy}>Copy Markdown</button>
          <button className="button secondary" type="button" onClick={download}>Download .md</button>
        </div>
        <p role="status" className="feedback">{message}</p>
      </section>
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App/>)
