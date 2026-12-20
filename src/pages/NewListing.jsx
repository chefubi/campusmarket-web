import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';

export default function NewListing() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', price: '', category_id: '', image_url: '' });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/api/v1/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    // FormData lets us send text fields AND a picture file in one request.
    const data = new FormData();
    data.append('title', form.title);
    data.append('description', form.description);
    data.append('price', form.price);
    data.append('category_id', form.category_id);
    if (file) data.append('image', file);
    else if (form.image_url) data.append('image_url', form.image_url);

    try {
      const res = await api.post('/api/v1/listings', data);
      navigate(`/listings/${res.data.id}`);
    } catch (err) {
      setError(errorMessage(err));   // the server is the judge: we show its messages
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container narrow">
      <h1>Sell an item</h1>
      <form onSubmit={submit} className="form">
        <label>Title
          <input name="title" value={form.title} onChange={onChange} maxLength={120} required />
        </label>
        <label>Description
          <textarea name="description" value={form.description} onChange={onChange} rows={4} maxLength={2000} required />
        </label>
        <label>Price (FCFA)
          <input name="price" type="number" min="100" value={form.price} onChange={onChange} required />
        </label>
        <label>Category
          <select name="category_id" value={form.category_id} onChange={onChange} required>
            <option value="">Choose…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label>Photo (jpg or png, max 2 MB)
          <input type="file" accept="image/png,image/jpeg" onChange={(e) => setFile(e.target.files[0] || null)} />
        </label>
        <label>…or a picture web address (optional)
          <input name="image_url" type="url" value={form.image_url} onChange={onChange} placeholder="https://…" disabled={!!file} />
        </label>
        {error && <p className="alert alert-error">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Publishing…' : 'Publish listing'}</button>
      </form>
    </div>
  );
}
