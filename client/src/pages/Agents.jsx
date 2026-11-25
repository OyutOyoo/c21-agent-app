import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { L } from '../labels.js';
import Modal from '../components/Modal.jsx';
import ResourceForm from '../components/ResourceForm.jsx';

const baseFields = [
  { name: 'name', label: 'Нэр', required: true },
  { name: 'email', label: 'И-мэйл', type: 'email', required: true },
  { name: 'phone', label: 'Утас' },
  { name: 'role', label: 'Эрх', type: 'select', options: L.role, required: true, default: 'agent' },
  { name: 'office', label: 'Салбар' },
  { name: 'licenseNo', label: 'Лицензийн дугаар' },
];

export default function Agents() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const load = () => api('/users').then(setRows);
  useEffect(() => {
    load();
  }, []);

  const isAdmin = user.role === 'admin';
  const fields = editing?._id
    ? [...baseFields.filter((f) => f.name !== 'email'), { name: 'password', label: 'Шинэ нууц үг (хоосон бол өөрчлөхгүй)', type: 'password' }]
    : [...baseFields, { name: 'password', label: 'Нууц үг', type: 'password', required: true }];

  const save = async (body) => {
    if (!body.password) delete body.password;
    if (editing._id) await api(`/users/${editing._id}`, { method: 'PATCH', body });
    else await api('/users', { method: 'POST', body });
    setEditing(null);
    load();
  };

  const toggle = async (u) => {
    await api(`/users/${u._id}`, { method: 'PATCH', body: { active: !u.active } });
    load();
  };

  return (
    <div>
      <div className="page-head">
        <h1>Агентууд <small>({rows.length})</small></h1>
        {isAdmin && <button onClick={() => setEditing({})}>+ Агент нэмэх</button>}
      </div>
      <table className="table">
        <thead><tr><th>Нэр</th><th>И-мэйл</th><th>Утас</th><th>Эрх</th><th>Салбар</th><th>Төлөв</th><th /></tr></thead>
        <tbody>
          {rows.map((u) => (
            <tr key={u._id}>
              <td><b>{u.name}</b></td><td>{u.email}</td><td>{u.phone}</td><td>{L.role[u.role]}</td><td>{u.office}</td>
              <td><span className={`badge ${u.active ? 'active' : 'withdrawn'}`}>{u.active ? 'Идэвхтэй' : 'Идэвхгүй'}</span></td>
              <td className="row-actions">
                {isAdmin && <button className="link" onClick={() => setEditing(u)}>Засах</button>}
                {isAdmin && u._id !== user._id && (
                  <button className="link danger" onClick={() => toggle(u)}>{u.active ? 'Идэвхгүй болгох' : 'Идэвхжүүлэх'}</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {editing && (
        <Modal title={editing._id ? 'Агент засах' : 'Агент нэмэх'} onClose={() => setEditing(null)}>
          <ResourceForm fields={fields} initial={editing} onSubmit={save} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}
