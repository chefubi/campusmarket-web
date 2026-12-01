import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage, formatPrice } from '../api';
import { useAuth } from '../AuthContext';

export default function Orders() {
  const { refresh } = useAuth();
  const [tab, setTab] = useState('purchases');
  const [orders, setOrders] = useState([]);
  const [sales, setSales] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    try {
      const [o, s] = await Promise.all([api.get('/api/orders'), api.get('/api/orders/sales')]);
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
      await api.post(`/api/orders/${order.id}/pay`);
      setMessage(`Order #${order.id} paid from your wallet.`);
      await Promise.all([load(), refresh()]);   // reload the list and the balance in the navbar
    } catch (e) {
      setError(errorMessage(e));
    }
  }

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
                <td><span className={o.status === 'paid' ? 'tag tag-ok' : 'tag'}>{o.status}</span></td>
                <td>{o.status === 'pending' && <button className="btn" onClick={() => pay(o)}>Pay from wallet</button>}</td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan="6" className="muted">You have no orders yet.</td></tr>}
          </tbody>
        </table>
      )}

      {tab === 'sales' && (
        <table className="table">
          <thead><tr><th>#</th><th>Item</th><th>Buyer</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {sales.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.listing?.title}</td>
                <td>{o.buyer?.name}</td>
                <td>{formatPrice(o.amount)}</td>
                <td><span className={o.status === 'paid' ? 'tag tag-ok' : 'tag'}>{o.status}</span></td>
              </tr>
            ))}
            {sales.length === 0 && <tr><td colSpan="5" className="muted">Nobody has ordered your items yet.</td></tr>}
          </tbody>
        </table>
      )}
    </div>
  );
}
