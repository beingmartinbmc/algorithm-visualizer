import { ArrowUp } from 'lucide-react';
import type { Step } from './algorithms/model';

function WaterChart({ heights, left, right, water }: NonNullable<Step['chart']>) {
  const max = Math.max(...heights, 1);
  const level = Math.min(heights[left], heights[right]);
  const width = 100 / heights.length;
  return (
    <div className="chart" role="img" aria-label={`Heights: ${heights.join(', ')}. Left at ${left}, right at ${right}. ${water ? 'Water depths: ' + water.join(', ') : 'Water level: ' + level}`}>
      {!water && <div className="water" style={{ left: (left + 0.5) * width + '%', width: (right - left) * width + '%', height: level / max * 100 + '%' }} />}
      {heights.map((h, i) => (
        <div key={i} className={`column ${i === left ? 'left' : i === right ? 'right' : ''} ${!water && (i < left || i > right) ? 'discarded' : ''}`}>
          {water && water[i] > 0 && <div className="water" style={{ bottom: h / max * 100 + '%', height: water[i] / max * 100 + '%' }} />}
          <div className="bar" style={{ height: h / max * 100 + '%' }}><strong>{h}</strong></div>
          <div className="index">{i}</div>
          {(i === left || i === right) && <span className="pointer"><ArrowUp size={17} strokeWidth={2.5} />{i === left && i === right ? 'L/R' : i === left ? 'L' : 'R'}</span>}
        </div>
      ))}
    </div>
  );
}

export default function Diagram({ step }: { step: Step }) {
  return (
    <>
      <div className="diagram">
        {step.chart && <WaterChart {...step.chart} />}
        {step.matrix && (
          <table className="matrix" aria-label="Current matrix">
            <tbody>{step.matrix.values.map((r, i) => (
              <tr key={i}>{r.map((value, j) => (
                <td key={j} aria-current={i === step.matrix?.at[0] && j === step.matrix.at[1] ? 'step' : undefined}>{value}</td>
              ))}</tr>
            ))}</tbody>
          </table>
        )}
        {step.rows?.map(({ label, values, active, range }) => (
          <div key={label} className="cell-row">
            <div className="row-label">{label}</div>
            <div className="cells">
              {!values.length && <span>Empty</span>}
              {values.map((value, i) => (
                <div key={i} className={active.includes(i) ? 'current' : range && i >= range[0] && i <= range[1] ? 'inside' : ''}>
                  <b>{value}</b><small>{i}</small>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <dl className="stats">
        {Object.entries(step.stats).map(([name, value]) => (
          <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </>
  );
}
