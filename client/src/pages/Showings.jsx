import ResourcePage from '../components/ResourcePage.jsx';
import { fmtDate } from '../api.js';
import { L } from '../labels.js';

const fields = [
  { name: 'property', label: 'Үл хөдлөх', type: 'ref', ref: '/properties', refLabel: 'title', required: true, wide: true },
  { name: 'client', label: 'Харилцагч', type: 'ref', ref: '/clients', required: true, wide: true },
  { name: 'scheduledAt', label: 'Огноо, цаг', type: 'datetime', required: true },
  { name: 'durationMin', label: 'Үргэлжлэх (мин)', type: 'number' },
  { name: 'status', label: 'Төлөв', type: 'select', options: L.showingStatus, required: true, default: 'scheduled' },
  { name: 'feedback', label: 'Харилцагчийн сэтгэгдэл', type: 'textarea', wide: true },
];

const columns = [
  { label: 'Огноо', render: (r) => <b>{fmtDate(r.scheduledAt)}</b> },
  { label: 'Үл хөдлөх', render: (r) => r.property?.title },
  { label: 'Харилцагч', render: (r) => `${r.client?.name || ''} · ${r.client?.phone || ''}` },
  { label: 'Төлөв', render: (r) => <span className={`badge ${r.status}`}>{L.showingStatus[r.status]}</span> },
  { label: 'Сэтгэгдэл', render: (r) => r.feedback },
];

const filters = [
  { name: 'status', label: 'Төлөв', options: L.showingStatus },
  { name: 'from', label: 'Эхлэх', type: 'date' },
  { name: 'to', label: 'Дуусах', type: 'date' },
];

export default function Showings() {
  return <ResourcePage title="Үзлэгүүд" endpoint="/showings" fields={fields} columns={columns} filters={filters} newLabel="Үзлэг товлох" />;
}
