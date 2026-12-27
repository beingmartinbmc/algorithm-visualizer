import { useState } from 'react';
import type { Input, Problem } from './algorithms/model';

export default function EditInput({ problem, input, run, close }: {
  problem: Problem; input: Input; run: (input: Input) => void; close: () => void;
}) {
  const [error, setError] = useState('');
  return (
    <form onSubmit={e => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      const next: Input = {};
      try {
        for (const [name, original] of Object.entries(input)) {
          const value = String(data.get(name)).trim();
          next[name] = typeof original === 'string' ? value : JSON.parse(Array.isArray(original) && !value.startsWith('[') ? '[' + value + ']' : value);
        }
        run(next);
        close();
      } catch (err) {
        setError(err instanceof SyntaxError ? 'Check the numbers, commas and brackets.' : (err as Error).message);
      }
    }}>
      <p>{problem.constraints}</p>
      {Object.entries(input).map(([key, value]) => <label className="field" key={key}>{key}
        <input required autoComplete="off" name={key} maxLength={512} defaultValue={typeof value === 'string' ? value : JSON.stringify(value)} />
      </label>)}
      {error && <p role="alert">{error}</p>}
      <div className="form-actions"><button type="button" onClick={close}>Cancel</button><button className="primary">Apply input</button></div>
    </form>
  );
}
