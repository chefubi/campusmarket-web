import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../api';
import { useAuth } from '../AuthContext';

export default function Admin() {
  const { user: me } = useAuth();
  const [data, setData] = useState(null);
  const [security, setSecurity] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [o, s] = await Promise.all([api.get('/api/v1/admin/overview'), api.get('/api/v1/admin/security')]);
      setData(o.data);
      setSecurity(s.data);
    } catch (e) {
      setError(e?.response?.status === 403 ? 'Administrators only.' : errorMessage(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function act(request) {
    setError('');
    try {
      await request();
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  if (error && !data) return <div className="container"><p className="alert alert-error">{error}</p></div>;
  if (!data || !security) return <div className="container"><p className="muted">Loading…</p></div>;

  return (
    <div className="container">
      <h1>Administration</h1>
      {error && <p className="alert alert-error">{error}</p>}
      <div className="stats">
        <div className="card stat"><span className="muted">Users</span><strong>{data.counts.users}</strong></div>
        <div className="card stat"><span className="muted">Listings</span><strong>{data.counts.listings}</strong></div>
        <div className="card stat"><span className="muted">Orders</span><strong>{data.counts.orders}</strong></div>
      </div>

      <h2>Users</h2>
      <table className="table">
        <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last login</th><th></th></tr></thead>
        <tbody>
          {data.users.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td><span className="tag">{u.role}</span></td>
              <td><span className={u.status === 'active' ? 'tag tag-ok' : 'tag'}>{u.status}</span></td>
              <td className="small">{u.last_login_at ? `${new Date(u.last_login_at).toLocaleString()} (${u.last_login_ip})` : '—'}</td>
              <td>
                {u.id !== me?.id && (
                  <>
                    <button className="btn" onClick={() => act(() => api.patch(`/api/v1/admin/users/${u.id}/role`, { role: u.role === 'admin' ? 'member' : 'admin' }))}>
                      {u.role === 'admin' ? 'Make member' : 'Make admin'}
                    </button>{' '}
                    <button className="btn" onClick={() => act(() => api.patch(`/api/v1/admin/users/${u.id}/status`, { status: u.status === 'active' ? 'suspended' : 'active' }))}>
                      {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Blocked logins (temporary)</h2>
      <table className="table">
        <thead><tr><th>IP</th><th>Type</th><th>Failures</th><th>Blocked until</th><th></th></tr></thead>
        <tbody>
          {security.lockouts.map((l) => (
            <tr key={l.id}>
              <td>{l.ip}</td>
              <td>{l.type}</td>
              <td>{l.failed_count}</td>
              <td>{new Date(l.blocked_until).toLocaleTimeString()}</td>
              <td><button className="btn" onClick={() => act(() => api.delete(`/api/v1/admin/lockouts/${l.id}`))}>Unblock</button></td>
            </tr>
          ))}
          {security.lockouts.length === 0 && <tr><td colSpan="5" className="muted">Nobody is blocked right now.</td></tr>}
        </tbody>
      </table>

      <h2>Latest login attempts</h2>
      <table className="table">
        <thead><tr><th>When</th><th>IP</th><th>Account</th><th>Result</th></tr></thead>
        <tbody>
          {security.attempts.map((a) => (
            <tr key={a.id}>
              <td className="small">{new Date(a.created_at).toLocaleString()}</td>
              <td>{a.ip}</td>
              <td>{a.user || 'unknown email'}</td>
              <td><span className={a.successful ? 'tag tag-ok' : 'tag'}>{a.successful ? 'success' : 'failed'}</span></td>
            </tr>
          ))}
          {security.attempts.length === 0 && <tr><td colSpan="4" className="muted">No attempts recorded yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
