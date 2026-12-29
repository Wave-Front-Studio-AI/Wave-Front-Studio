import { useId, useState } from 'react'
import { DEPTHS, MAX_AREA, WASTE, estimate } from '../lib/sampleCalculator.js'

const money = (value) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

function Choices({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="calc-choices">
      <legend>{legend}</legend>
      {options.map(([label, option]) => (
        <label key={label}>
          <input className="sr-only" type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  )
}

// A calculator that works, on the page that sells them.
export default function SampleCalculator({ title, note }) {
  const id = useId()
  const [area, setArea] = useState('400')
  const [depth, setDepth] = useState(0.5)
  const [waste, setWaste] = useState(5)
  const { lines, total } = estimate({ area, depth, waste })
  return (
    <div className="calc wf-panel" role="group" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <div className="calc-grid">
        <div className="calc-inputs">
          <label className="calc-area">
            <span>Area in square feet</span>
            <input type="number" inputMode="numeric" min="1" max={MAX_AREA} value={area} onChange={(event) => setArea(event.target.value)} />
          </label>
          <Choices legend="Depth" name={`${id}-depth`} options={DEPTHS} value={depth} onChange={setDepth} />
          <Choices legend="Extra for waste" name={`${id}-waste`} options={WASTE.map((amount) => [`${amount}%`, amount])} value={waste} onChange={setWaste} />
        </div>
        <div className="calc-result">
          <dl>
            {lines.map((line) => (
              <div key={line.name}>
                <dt>{line.name} × {line.quantity}</dt>
                <dd>{money(line.price)}</dd>
              </div>
            ))}
          </dl>
          <p className="calc-total" aria-live="polite">
            <span>Estimated total</span> <strong>{money(total)}</strong>
          </p>
        </div>
      </div>
      <p className="wf-note">{note}</p>
    </div>
  )
}
