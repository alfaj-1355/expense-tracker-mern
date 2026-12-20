import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';
import { CATEGORIES } from '../constants';

const today = () => new Date().toISOString().slice(0, 10);
const empty = { title: '', amount: '', category: 'Food', date: today(), note: '' };

export default function ExpenseForm({ editing, onSaved, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Fill the form when the user clicks "Edit" on a row.
  useEffect(() => {
    setError('');
    setForm(editing ? { ...editing, date: editing.date.slice(0, 10) } : empty);
  }, [editing]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    // Client-side check for instant feedback; the API validates again.
    if (!form.title.trim()) return setError('Title is required');
    if (!(Number(form.amount) > 0)) return setError('Amount must be greater than 0');

    setBusy(true);
    try {
      const payload = { title: form.title, amount: Number(form.amount), category: form.category, date: form.date, note: form.note };
      if (editing) await api.put(`/expenses/${editing._id}`, payload);
      else await api.post('/expenses', payload);
      setForm(empty);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
      <label>Title<input value={form.title} onChange={set('title')} maxLength={100} /></label>
      <div className="row">
        <label>Amount (₹)<input type="number" min="0" step="0.01" value={form.amount} onChange={set('amount')} /></label>
        <label>Date<input type="date" value={form.date} onChange={set('date')} /></label>
      </div>
      <label>Category
        <select value={form.category} onChange={set('category')}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Note (optional)<input value={form.note} onChange={set('note')} maxLength={300} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button className="primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add expense'}</button>
        {editing && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
