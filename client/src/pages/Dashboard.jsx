import { useCallback, useEffect, useState } from 'react';
import api, { errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import Summary from '../components/Summary';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import { CATEGORIES } from '../constants';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ category: '', q: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    try {
      const params = { page, limit: 8 };
      Object.entries(filters).forEach(([k, v]) => v && (params[k] = v));
      const [list, sum] = await Promise.all([api.get('/expenses', { params }), api.get('/expenses/summary')]);
      setData(list.data);
      setSummary(sum.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    load();
  }, [load]);

  const changeFilter = (k) => (e) => {
    setFilters({ ...filters, [k]: e.target.value });
    setPage(1);
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.delete(`/expenses/${id}`);
      if (editing?._id === id) setEditing(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const saved = () => {
    setEditing(null);
    load();
  };

  return (
    <>
      <header className="topbar">
        <h1 className="brand">Spendly</h1>
        <div>
          <span className="muted">{user.name}</span>
          <button className="ghost" onClick={logout}>Log out</button>
        </div>
      </header>

      <main className="layout">
        <aside>
          <Summary summary={summary} />
          <ExpenseForm editing={editing} onSaved={saved} onCancel={() => setEditing(null)} />
        </aside>

        <section className="panel">
          <h2>Expenses</h2>
          <div className="filters">
            <input placeholder="Search title" value={filters.q} onChange={changeFilter('q')} aria-label="Search by title" />
            <select value={filters.category} onChange={changeFilter('category')} aria-label="Filter by category">
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input type="date" value={filters.from} onChange={changeFilter('from')} aria-label="From date" />
            <input type="date" value={filters.to} onChange={changeFilter('to')} aria-label="To date" />
          </div>

          {error && <p className="error" role="alert">{error}</p>}
          {loading ? (
            <p className="muted">Loading…</p>
          ) : (
            <ExpenseList items={data.items} onEdit={setEditing} onDelete={remove} />
          )}

          <div className="pager">
            <button className="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span className="muted small">Page {data.page} of {data.pages} · {data.total} total</span>
            <button className="ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </section>
      </main>
    </>
  );
}
