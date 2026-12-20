import { money } from '../constants';

export default function Summary({ summary }) {
  if (!summary) return <section className="panel"><p className="muted">Loading summary…</p></section>;
  const max = Math.max(...summary.byCategory.map((c) => c.total), 1);

  return (
    <section className="panel">
      <p className="muted small">Total spent</p>
      <p className="total">{money(summary.total)}</p>

      {summary.byCategory.length === 0 ? (
        <p className="muted">No expenses yet. Add your first one below.</p>
      ) : (
        <ul className="bars">
          {summary.byCategory.map((c) => (
            <li key={c.category}>
              <div className="bar-row">
                <span>{c.category}</span>
                <span>{money(c.total)}</span>
              </div>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${(c.total / max) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
