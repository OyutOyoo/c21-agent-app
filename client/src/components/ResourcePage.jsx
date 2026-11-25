import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import Modal from './Modal.jsx';
import ResourceForm from './ResourceForm.jsx';

/**
 * List + filters + create/edit modal for one API resource.
 * columns: [{ label, render(row) }]
 * filters: [{ name, label, options? }]  (options -> select, else text search)
 */
export default function ResourcePage({ title, endpoint, columns, fields, filters = [], newLabel = 'Нэмэх', renderDetail }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [query, setQuery] = useState({});
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // {} for new, row for edit
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const qs = new URLSearchParams({ page, limit: 20, ...Object.fromEntries(Object.entries(query).filter(([, v]) => v)) });
    try {
      const r = await api(`${endpoint}?${qs}`);
      setRows(r.items);
      setMeta(r);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [endpoint, query, page]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (body) => {
    if (editing._id) await api(`${endpoint}/${editing._id}`, { method: 'PATCH', body });
    else await api(endpoint, { method: 'POST', body });
    setEditing(null);
    load();
  };

  const remove = async (row) => {
    if (!window.confirm('Устгах уу?')) return;
    await api(`${endpoint}/${row._id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div>
      <div className="page-head">
        <h1>{title} <small>({meta.total})</small></h1>
        <button onClick={() => setEditing({})}>+ {newLabel}</button>
      </div>

      {filters.length > 0 && (
        <div className="filters">
          {filters.map((f) =>
            f.options ? (
              <select key={f.name} value={query[f.name] || ''} onChange={(e) => { setPage(1); setQuery({ ...query, [f.name]: e.target.value }); }}>
                <option value="">{f.label}: бүгд</option>
                {Object.entries(f.options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            ) : (
              <input key={f.name} placeholder={f.label} type={f.type || 'text'} value={query[f.name] || ''}
                onChange={(e) => { setPage(1); setQuery({ ...query, [f.name]: e.target.value }); }} />
            )
          )}
        </div>
      )}

      {error && <div className="error">{error}</div>}

      <table className="table">
        <thead>
          <tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}<th /></tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={columns.length + 1} className="muted">Мэдээлэл алга</td></tr>
          )}
          {rows.map((r) => (
            <tr key={r._id}>
              {columns.map((c) => <td key={c.label}>{c.render(r)}</td>)}
              <td className="row-actions">
                {renderDetail && <button className="link" onClick={() => setDetail(r)}>Дэлгэрэнгүй</button>}
                <button className="link" onClick={() => setEditing(r)}>Засах</button>
                <button className="link danger" onClick={() => remove(r)}>Устгах</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {meta.pages > 1 && (
        <div className="pager">
          <button className="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button>
          <span>{page} / {meta.pages}</span>
          <button className="secondary" disabled={page >= meta.pages} onClick={() => setPage(page + 1)}>›</button>
        </div>
      )}

      {editing && (
        <Modal title={editing._id ? 'Засах' : newLabel} onClose={() => setEditing(null)}>
          <ResourceForm fields={fields} initial={editing} onSubmit={save} onCancel={() => setEditing(null)} />
        </Modal>
      )}
      {detail && (
        <Modal title="Дэлгэрэнгүй" onClose={() => setDetail(null)}>
          {renderDetail(detail, () => { setDetail(null); load(); })}
        </Modal>
      )}
    </div>
  );
}
