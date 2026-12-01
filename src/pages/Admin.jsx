import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api';

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/admin/overview')
      .then((r) => setData(r.data))
      .catch((e) => setError(e?.response?.status === 403 ? 'Administrators only.' : errorMessage(e)));
  }, []);

  if (error) return <div className="container"><p className="alert alert-error">{error}</p></div>;
  if (!data) return <div className="container"><p className="muted">Loading…</p></div>;

  return (
    <div className="container">
      <h1>Administration</h1>
      <div className="stats">
        <div className="card stat"><span className="muted">Users</span><strong>{data.counts.users}</strong></div>
        <div className="card stat"><span className="muted">Listings</span><strong>{data.counts.listings}</strong></div>
        <div className="card stat"><span className="muted">Orders</span><strong>{data.counts.orders}</strong></div>
      </div>

      <h2>Users</h2>
      <table className="table">
        <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Role</th></tr></thead>
        <tbody>
          {data.users.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td><span className="tag">{u.role}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">Admins can also delete any listing from its detail page.</p>
    </div>
  );
}
