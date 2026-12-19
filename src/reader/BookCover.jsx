// Closed hardcover used on the upload screen. The reader reuses it in Phase 3.
export default function BookCover() {
  return (
    <div className="book-front book-face">
      <div className="book-frame" />
      <div className="book-title">
        <p className="book-name foil">Foliora</p>
        <div className="book-line" />
        <p className="book-tag foil">Read beyond the page.</p>
      </div>
    </div>
  );
}
