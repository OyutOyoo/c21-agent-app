import ResourcePage from '../components/ResourcePage.jsx';
import { fmtMoney } from '../api.js';
import { L } from '../labels.js';

const fields = [
  { name: 'title', label: 'Гарчиг', required: true, wide: true },
  { name: 'listingType', label: 'Төрөл', type: 'select', options: L.listingType, required: true, default: 'sale' },
  { name: 'propertyType', label: 'Үл хөдлөхийн төрөл', type: 'select', options: L.propertyType, required: true, default: 'apartment' },
  { name: 'status', label: 'Төлөв', type: 'select', options: L.propertyStatus, required: true, default: 'active' },
  { name: 'price', label: 'Үнэ (₮)', type: 'number', required: true },
  { name: 'area', label: 'Талбай (м²)', type: 'number' },
  { name: 'rooms', label: 'Өрөө', type: 'number' },
  { name: 'floor', label: 'Давхар', type: 'number' },
  { name: 'totalFloors', label: 'Нийт давхар', type: 'number' },
  { name: 'yearBuilt', label: 'Ашиглалтад орсон он', type: 'number' },
  { name: 'address.district', label: 'Дүүрэг' },
  { name: 'address.khoroo', label: 'Хороо' },
  { name: 'address.street', label: 'Гудамж / хотхон' },
  { name: 'address.building', label: 'Байр' },
  { name: 'owner.name', label: 'Эзэмшигчийн нэр' },
  { name: 'owner.phone', label: 'Эзэмшигчийн утас' },
  { name: 'features', label: 'Онцлог (таслалаар)', type: 'list', wide: true },
  { name: 'images', label: 'Зургийн URL (таслалаар)', type: 'list', wide: true },
  { name: 'description', label: 'Тайлбар', type: 'textarea', wide: true },
];

const columns = [
  {
    label: 'Гарчиг',
    render: (r) => (
      <div className="title-cell">
        {r.images?.[0] && <img src={r.images[0]} alt="" />}
        <div><b>{r.title}</b><small className="muted">{[r.address?.district, r.address?.street].filter(Boolean).join(', ')}</small></div>
      </div>
    ),
  },
  { label: 'Төрөл', render: (r) => `${L.listingType[r.listingType]} · ${L.propertyType[r.propertyType]}` },
  { label: 'Үнэ', render: (r) => fmtMoney(r.price, r.currency) },
  { label: 'Талбай', render: (r) => (r.area ? `${r.area} м²` : '') },
  { label: 'Өрөө', render: (r) => r.rooms ?? '' },
  { label: 'Төлөв', render: (r) => <span className={`badge ${r.status}`}>{L.propertyStatus[r.status]}</span> },
];

const filters = [
  { name: 'q', label: 'Хайх' },
  { name: 'listingType', label: 'Төрөл', options: L.listingType },
  { name: 'propertyType', label: 'Үл хөдлөх', options: L.propertyType },
  { name: 'status', label: 'Төлөв', options: L.propertyStatus },
  { name: 'minPrice', label: 'Доод үнэ', type: 'number' },
  { name: 'maxPrice', label: 'Дээд үнэ', type: 'number' },
];

export default function Properties() {
  return <ResourcePage title="Үл хөдлөх хөрөнгө" endpoint="/properties" fields={fields} columns={columns} filters={filters} newLabel="Шинэ зар" />;
}
