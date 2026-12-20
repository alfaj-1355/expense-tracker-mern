import { money } from '../constants';

export default function ExpenseList({ items, onEdit, onDelete }) {
  if (items.length === 0) return <p className="muted empty">No expenses match. Add one or clear the filters.</p>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Date</th><th>Title</th><th>Category</th><th className="num">Amount</th><th /></tr>
        </thead>
        <tbody>
          {items.map((e) => (
            <tr key={e._id}>
              <td>{new Date(e.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
              <td>{e.title}{e.note && <span className="muted small block">{e.note}</span>}</td>
              <td>{e.category}</td>
              <td className="num">{money(e.amount)}</td>
              <td className="actions">
                <button className="link" onClick={() => onEdit(e)}>Edit</button>
                <button className="link danger" onClick={() => onDelete(e._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
