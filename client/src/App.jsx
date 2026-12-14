import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { L } from './labels.js';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Properties from './pages/Properties.jsx';
import Clients from './pages/Clients.jsx';
import Showings from './pages/Showings.jsx';
import Deals from './pages/Deals.jsx';
import Agents from './pages/Agents.jsx';

function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand"><img src="/logo.png" alt="" className="brand-logo" />C21 <span>Agent</span></div>
        <nav>
          <NavLink to="/" end>Хянах самбар</NavLink>
          <NavLink to="/properties">Үл хөдлөх</NavLink>
          <NavLink to="/clients">Харилцагчид</NavLink>
          <NavLink to="/showings">Үзлэгүүд</NavLink>
          <NavLink to="/deals">Хэлцлүүд</NavLink>
          {user.role !== 'agent' && <NavLink to="/agents">Агентууд</NavLink>}
        </nav>
        <div className="me">
          <div>{user.name}</div>
          <small>{L.role[user.role]}</small>
          <button className="link" onClick={logout}>Гарах</button>
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center">Ачаалж байна...</div>;
  if (!user)
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    );
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/showings" element={<Showings />} />
        <Route path="/deals" element={<Deals />} />
        {user.role !== 'agent' && <Route path="/agents" element={<Agents />} />}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}
