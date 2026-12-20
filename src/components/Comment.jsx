// Shows ONE comment. The text is placed inside {...}: React turns it into a text node,
// so "<img src=x onerror=...>" is displayed as letters and never becomes an element.
// Never replace this by dangerouslySetInnerHTML.
export default function Comment({ comment }) {
  return (
    <div className="comment">
      <strong>{comment.user?.name}</strong>
      <span className="muted small"> · {new Date(comment.created_at).toLocaleString()}</span>
      <p>{comment.body}</p>
    </div>
  );
}
