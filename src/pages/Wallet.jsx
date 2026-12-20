import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage, formatPrice } from '../api';
import { useAuth } from '../AuthContext';

export default function Wallet() {
  const { refresh } = useAuth();
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] });
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/api/v1/wallet');
      setWallet(data);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function deposit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/api/v1/wallet/deposit', { amount: Number(amount) });
      setAmount('');
      await Promise.all([load(), refresh()]);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="container narrow">
      <h1>My wallet</h1>
      <div className="card balance">
        <span className="muted">Balance</span>
        <strong className="price big">{formatPrice(wallet.balance)}</strong>
      </div>

      <form onSubmit={deposit} className="comment-form">
        <input type="number" min="100" placeholder="Amount to add (demo top-up)" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        <button className="btn">Add money</button>
      </form>
      {error && <p className="alert alert-error">{error}</p>}

      <h2>History</h2>
      <table className="table">
        <thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Amount</th></tr></thead>
        <tbody>
          {wallet.transactions.map((t) => (
            <tr key={t.id}>
              <td>{new Date(t.created_at).toLocaleString()}</td>
              <td><span className="tag">{t.type}</span></td>
              <td>{t.description}</td>
              <td className={t.amount < 0 ? 'neg' : 'pos'}>{t.amount > 0 ? '+' : ''}{formatPrice(t.amount)}</td>
            </tr>
          ))}
          {wallet.transactions.length === 0 && <tr><td colSpan="4" className="muted">No movements yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
