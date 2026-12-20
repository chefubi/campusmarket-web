import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage, formatPrice } from '../api';
import { useAuth } from '../AuthContext';

export default function Orders() {
  const { refresh } = useAuth();
  const [tab, setTab] = useState('purchases');
  const [orders, setOrders] = useState([]);
  const [sales, setSales] = useState([]);
  const [codes, setCodes] = useState({});   // what the seller typed, per order id
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    try {
      const [o, s] = await Promise.all([api.get('/api/v1/orders'), api.get('/api/v1/orders/sales')]);
      setOrders(o.data);
      setSales(s.data);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function pay(order) {
    setError('');
    setMessage('');
    try {
      await api.post(`/api/v1/orders/${order.id}/pay`);
      setMessage(`Order #${order.id} paid from your wallet. Show your pickup code to the seller.`);
      await Promise.all([load(), refresh()]);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function confirmPickup(order) {
    setError('');
    setMessage('');
    try {
      await api.post(`/api/v1/orders/${order.id}/pickup`, { code: codes[order.id] || '' });
      setMessage(`Order #${order.id} completed.`);
      setCodes({ ...codes, [order.id]: '' });
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  const tagClass = (status) => (status === 'pending' ? 'tag' : 'tag tag-ok');

  return (
    <div className="container">
      <h1>Orders</h1>
      <div className="tabs">
        <button className={tab === 'purchases' ? 'tab active' : 'tab'} onClick={() => setTab('purchases')}>My purchases</button>
        <button className={tab === 'sales' ? 'tab active' : 'tab'} onClick={() => setTab('sales')}>My sales</button>
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {message && <p className="alert alert-ok">{message}</p>}

      {tab === 'purchases' && (
        <table className="table">
          <thead><tr><th>#</th><th>Item</th><th>Seller</th><th>Amount</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td><Link to={`/listings/${o.listing_id}`}>{o.listing?.title}</Link></td>
                <td>{o.listing?.user?.name}</td>
                <td>{formatPrice(o.amount)}</td>
                <td><span className={tagClass(o.status)}>{o.status}</span></td>
                <td>
                  {o.status === 'pending' && <button className="btn" onClick={() => pay(o)}>Pay from wallet</button>}
                  {o.pickup_code && <span>Pickup code: <strong>{o.pickup_code}</strong></span>}
                </td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan="6" className="muted">You have no orders yet.</td></tr>}
          </tbody>
        </table>
      )}

      {tab === 'sales' && (
        <table className="table">
          <thead><tr><th>#</th><th>Item</th><th>Buyer</th><th>Amount</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {sales.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.listing?.title}</td>
                <td>{o.buyer?.name}</td>
                <td>{formatPrice(o.amount)}</td>
                <td><span className={tagClass(o.status)}>{o.status}</span></td>
                <td>
                  {o.status === 'paid' && (
                    <>
                      <input
                        placeholder="Buyer's code"
                        maxLength={20}
                        value={codes[o.id] || ''}
                        onChange={(e) => setCodes({ ...codes, [o.id]: e.target.value })}
                      />{' '}
                      <button className="btn" onClick={() => confirmPickup(o)}>Confirm pickup</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {sales.length === 0 && <tr><td colSpan="6" className="muted">Nobody has ordered your items yet.</td></tr>}
          </tbody>
        </table>
      )}
    </div>
  );
}
