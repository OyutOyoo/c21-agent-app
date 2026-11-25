import ResourcePage from '../components/ResourcePage.jsx';
import { fmtDate, fmtMoney } from '../api.js';
import { L } from '../labels.js';

const fields = [
  { name: 'property', label: 'Үл хөдлөх', type: 'ref', ref: '/properties', refLabel: 'title', required: true, wide: true },
  { name: 'client', label: 'Харилцагч', type: 'ref', ref: '/clients', required: true, wide: true },
  { name: 'stage', label: 'Шат', type: 'select', options: L.dealStage, required: true, default: 'offer' },
  { name: 'amount', label: 'Дүн (₮)', type: 'number', required: true },
  { name: 'commissionRate', label: 'Шимтгэл (%)', type: 'number' },
  { name: 'notes', label: 'Тэмдэглэл', type: 'textarea', wide: true },
];

const columns = [
  { label: 'Үл хөдлөх', render: (r) => <b>{r.property?.title}</b> },
  { label: 'Харилцагч', render: (r) => r.client?.name },
  { label: 'Дүн', render: (r) => fmtMoney(r.amount) },
  { label: 'Шимтгэл', render: (r) => `${fmtMoney(r.commission)} (${r.commissionRate}%)` },
  { label: 'Шат', render: (r) => <span className={`badge ${r.stage}`}>{L.dealStage[r.stage]}</span> },
  { label: 'Хаасан', render: (r) => fmtDate(r.closedAt) },
];

export default function Deals() {
  return (
    <ResourcePage title="Хэлцлүүд" endpoint="/deals" fields={fields} columns={columns}
      filters={[{ name: 'stage', label: 'Шат', options: L.dealStage }]} newLabel="Шинэ хэлцэл" />
  );
}
