import { Link } from 'react-router-dom';
import { formatPrice } from '../api';

export default function ListingCard({ listing }) {
  return (
    <Link to={`/listings/${listing.id}`} className="card listing-card">
      {listing.image_url ? (
        <img src={listing.image_url} alt={listing.title} className="card-img" />
      ) : (
        <div className="card-img placeholder">No photo</div>
      )}
      <div className="card-body">
        <div className="row-between">
          <span className="tag">{listing.category?.name}</span>
          {listing.status === 'sold' && <span className="tag tag-sold">Sold</span>}
        </div>
        {/* {value} is escaped by React, so HTML typed by a user is shown as plain text, never run */}
        <h3>{listing.title}</h3>
        <p className="price">{formatPrice(listing.price)}</p>
        <p className="muted small">by {listing.user?.name}</p>
      </div>
    </Link>
  );
}
