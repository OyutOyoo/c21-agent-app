import { useEffect, useState } from 'react';
import { api, fmtDate, fmtMoney } from '../api.js';
import { L } from '../labels.js';

function Breakdown({ title, data, labels }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  return (
    <div className="card">
      <h3>{title} <small className="muted">({total})</small></h3>
      {Object.entries(labels).map(([k, label]) => (
        <div key={k} className="bar-row">
          <span>{label}</span>
          <div className="bar"><div style={{ width: total ? `${((data[k] || 0) / total) * 100}%` : 0 }} /></div>
          <b>{data[k] || 0}</b>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const [d, setD] = useState(null);
  useEffect(() => {
    api('/dashboard').then(setD);
  }, []);
  if (!d) return <div>Ачаалж байна...</div>;

  return (
    <div>
      <h1>Хянах самбар</h1>
      <div className="stats">
        <div className="stat"><small>Энэ сарын хаасан хэлцэл</small><b>{d.thisMonth.dealsWon}</b></div>
        <div className="stat"><small>Энэ сарын борлуулалт</small><b>{fmtMoney(d.thisMonth.volume)}</b></div>
        <div className="stat"><small>Энэ сарын шимтгэл</small><b>{fmtMoney(d.thisMonth.commission)}</b></div>
        <div className="stat"><small>Идэвхтэй зар</small><b>{d.propertiesByStatus.active || 0}</b></div>
      </div>

      <div className="cols">
        <div className="card">
          <h3>Ойрын 7 хоногийн үзлэг</h3>
          {d.upcomingShowings.length === 0 && <p className="muted">Товлосон үзлэг алга</p>}
          {d.upcomingShowings.map((s) => (
            <div key={s._id} className="list-row">
              <b>{fmtDate(s.scheduledAt)}</b>
              <span>{s.property?.title}</span>
              <span className="muted">{s.client?.name} · {s.client?.phone}</span>
            </div>
          ))}
        </div>
        <Breakdown title="Хэлцлийн шат" data={d.dealsByStage} labels={L.dealStage} />
        <Breakdown title="Харилцагчид" data={d.clientsByStatus} labels={L.clientStatus} />
        <Breakdown title="Үл хөдлөх" data={d.propertiesByStatus} labels={L.propertyStatus} />
      </div>
    </div>
  );
}
