import { useEffect, useState } from 'react';
import { api } from '../api.js';

export const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
function setPath(obj, path, value) {
  const keys = path.split('.');
  const copy = { ...obj };
  let cur = copy;
  keys.slice(0, -1).forEach((k) => {
    cur[k] = { ...(cur[k] || {}) };
    cur = cur[k];
  });
  cur[keys.at(-1)] = value;
  return copy;
}

const toLocalInput = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  return new Date(dt.getTime() - dt.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
};

function RefSelect({ field, value, onChange }) {
  const [opts, setOpts] = useState([]);
  useEffect(() => {
    api(`${field.ref}?limit=100`).then((r) => setOpts(Array.isArray(r) ? r : r.items));
  }, [field.ref]);
  const id = value && typeof value === 'object' ? value._id : value;
  return (
    <select value={id || ''} onChange={(e) => onChange(e.target.value)} required={field.required}>
      <option value="">-- сонгох --</option>
      {opts.map((o) => (
        <option key={o._id} value={o._id}>{o[field.refLabel || 'name']}</option>
      ))}
    </select>
  );
}

/** Generic form driven by a field config list. */
export default function ResourceForm({ fields, initial, onSubmit, onCancel }) {
  const [data, setData] = useState(initial || {});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      let body = {};
      for (const f of fields) {
        let v = getPath(data, f.name);
        if (v && typeof v === 'object' && v._id) v = v._id;
        if (f.type === 'number') v = v === '' || v == null ? undefined : Number(v);
        if (f.type === 'list') v = typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : v;
        if (f.type === 'datetime' && v) v = new Date(v).toISOString();
        if (v !== undefined) body = setPath(body, f.name, v);
      }
      await onSubmit(body);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <div className="grid">
        {fields.map((f) => {
          const raw = getPath(data, f.name);
          const set = (v) => setData((d) => setPath(d, f.name, v));
          let input;
          if (f.type === 'select')
            input = (
              <select value={raw ?? f.default ?? ''} onChange={(e) => set(e.target.value)} required={f.required}>
                {!f.required && <option value="">--</option>}
                {Object.entries(f.options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            );
          else if (f.type === 'ref') input = <RefSelect field={f} value={raw} onChange={set} />;
          else if (f.type === 'textarea')
            input = <textarea rows={3} value={raw ?? ''} onChange={(e) => set(e.target.value)} />;
          else
            input = (
              <input
                type={f.type === 'datetime' ? 'datetime-local' : f.type === 'list' ? 'text' : f.type || 'text'}
                value={f.type === 'datetime' ? toLocalInput(raw) : Array.isArray(raw) ? raw.join(', ') : raw ?? ''}
                onChange={(e) => set(e.target.value)}
                required={f.required}
                min={f.type === 'number' ? 0 : undefined}
              />
            );
          return (
            <label key={f.name} className={f.wide ? 'wide' : ''}>
              <span>{f.label}{f.required && ' *'}</span>
              {input}
            </label>
          );
        })}
      </div>
      {error && <div className="error">{error}</div>}
      <div className="actions">
        <button type="button" className="secondary" onClick={onCancel}>Болих</button>
        <button type="submit" disabled={saving}>{saving ? 'Хадгалж байна...' : 'Хадгалах'}</button>
      </div>
    </form>
  );
}
