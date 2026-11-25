import { useState } from 'react';
import ResourcePage from '../components/ResourcePage.jsx';
import { api, fmtDate, fmtMoney } from '../api.js';
import { L } from '../labels.js';

const fields = [
  { name: 'name', label: 'Нэр', required: true },
  { name: 'phone', label: 'Утас', required: true },
  { name: 'email', label: 'И-мэйл', type: 'email' },
  { name: 'type', label: 'Төрөл', type: 'select', options: L.clientType, required: true, default: 'buyer' },
  { name: 'status', label: 'Төлөв', type: 'select', options: L.clientStatus, required: true, default: 'new' },
  { name: 'source', label: 'Эх сурвалж (FB, санал болгосон...)' },
  { name: 'budgetMin', label: 'Төсөв доод (₮)', type: 'number' },
  { name: 'budgetMax', label: 'Төсөв дээд (₮)', type: 'number' },
  { name: 'preferences', label: 'Хүсэлт, шаардлага', type: 'textarea', wide: true },
];

const columns = [
  { label: 'Нэр', render: (r) => <b>{r.name}</b> },
  { label: 'Утас', render: (r) => <a href={`tel:${r.phone}`}>{r.phone}</a> },
  { label: 'Төрөл', render: (r) => L.clientType[r.type] },
  { label: 'Төсөв', render: (r) => (r.budgetMax ? `${fmtMoney(r.budgetMin || 0)} – ${fmtMoney(r.budgetMax)}` : '') },
  { label: 'Төлөв', render: (r) => <span className={`badge ${r.status}`}>{L.clientStatus[r.status]}</span> },
];

const filters = [
  { name: 'q', label: 'Нэр, утас хайх' },
  { name: 'type', label: 'Төрөл', options: L.clientType },
  { name: 'status', label: 'Төлөв', options: L.clientStatus },
];

function ClientDetail({ client, onChanged }) {
  const [c, setC] = useState(client);
  const [text, setText] = useState('');
  const add = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setC(await api(`/clients/${c._id}/notes`, { method: 'POST', body: { text } }));
    setText('');
  };
  return (
    <div>
      <p><b>{c.name}</b> · {c.phone} {c.email && `· ${c.email}`}</p>
      <p className="muted">{L.clientType[c.type]} · {L.clientStatus[c.status]} {c.source && `· ${c.source}`}</p>
      {c.preferences && <p>{c.preferences}</p>}
      <h4>Тэмдэглэл</h4>
      <form onSubmit={add} className="inline-form">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ярьсан зүйл, дараагийн алхам..." />
        <button>Нэмэх</button>
      </form>
      {[...c.notes].reverse().map((n) => (
        <div key={n._id} className="note"><small className="muted">{fmtDate(n.createdAt)}</small><div>{n.text}</div></div>
      ))}
      <div className="actions"><button className="secondary" onClick={onChanged}>Хаах</button></div>
    </div>
  );
}

export default function Clients() {
  return (
    <ResourcePage
      title="Харилцагчид" endpoint="/clients" fields={fields} columns={columns} filters={filters} newLabel="Шинэ харилцагч"
      renderDetail={(row, close) => <ClientDetail client={row} onChanged={close} />}
    />
  );
}
