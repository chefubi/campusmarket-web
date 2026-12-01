import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage, formatPrice } from '../api';
import { useAuth } from '../AuthContext';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [l, c] = await Promise.all([
        api.get(`/api/listings/${id}`),
        api.get(`/api/listings/${id}/comments`),
      ]);
      setListing(l.data);
      setComments(c.data);
    } catch (e) {
      setError(e?.response?.status === 404 ? 'This listing does not exist.' : errorMessage(e));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function buy() {
    setBusy(true);
    setError('');
    try {
      await api.post('/api/orders', { listing_id: listing.id });
      navigate('/orders');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await api.delete(`/api/listings/${listing.id}`);
      navigate('/');
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function addComment(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/api/listings/${id}/comments`, { body });
      setBody('');
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (error && !listing) return <div className="container"><p className="alert alert-error">{error}</p></div>;
  if (!listing) return <div className="container"><p className="muted">Loading…</p></div>;

  const isOwner = user && user.id === listing.user_id;
  const canDelete = user && (isOwner || user.role === 'admin');
  const canBuy = user && !isOwner && listing.status === 'available';

  return (
    <div className="container detail">
      <div className="detail-main">
        {listing.image_url ? (
          <img src={listing.image_url} alt={listing.title} className="detail-img" />
        ) : (
          <div className="detail-img placeholder">No photo</div>
        )}
        <div>
          <span className="tag">{listing.category?.name}</span>{' '}
          {listing.status === 'sold' && <span className="tag tag-sold">Sold</span>}
          <h1>{listing.title}</h1>
          <p className="price big">{formatPrice(listing.price)}</p>
          <p className="muted">Sold by {listing.user?.name}</p>
          <p className="description">{listing.description}</p>

          {error && <p className="alert alert-error">{error}</p>}

          <div className="actions">
            {canBuy && (
              <button className="btn" onClick={buy} disabled={busy}>
                {busy ? 'Ordering…' : 'Buy this item'}
              </button>
            )}
            {!user && listing.status === 'available' && (
              <button className="btn" onClick={() => navigate('/login')}>Log in to buy</button>
            )}
            {canDelete && <button className="btn btn-danger" onClick={remove}>Delete</button>}
          </div>
        </div>
      </div>

      <section className="comments">
        <h2>Comments ({comments.length})</h2>
        {user ? (
          <form onSubmit={addComment} className="comment-form">
            <input
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Ask the seller a question…"
              maxLength={500}
              required
            />
            <button className="btn">Post</button>
          </form>
        ) : (
          <p className="muted">Log in to write a comment.</p>
        )}
        {comments.map((c) => (
          <div key={c.id} className="comment">
            <strong>{c.user?.name}</strong>
            <span className="muted small"> · {new Date(c.created_at).toLocaleString()}</span>
            <p>{c.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
