import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api';
import ListingCard from '../components/ListingCard';

export default function Home() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/v1/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get('/api/v1/listings', { params: { q: q || undefined, category_id: categoryId || undefined, page } })
      .then((r) => {
        if (cancelled) return;
        setListings(r.data.data);
        setLastPage(r.data.last_page);
        setError('');
      })
      .catch((e) => !cancelled && setError(errorMessage(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [q, categoryId, page]);

  return (
    <div className="container">
      <h1>Browse items</h1>
      <div className="filters">
        <input
          type="search"
          placeholder="Search by title…"
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
        />
        <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p className="muted">Loading…</p>}
      {!loading && !error && listings.length === 0 && <p className="muted">No items found.</p>}

      <div className="grid">
        {listings.map((l) => (
          <ListingCard key={l.id} listing={l} />
        ))}
      </div>

      {lastPage > 1 && (
        <div className="pager">
          <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="muted">Page {page} of {lastPage}</span>
          <button className="btn btn-ghost" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
