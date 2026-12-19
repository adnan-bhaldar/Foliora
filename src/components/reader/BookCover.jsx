// Hardcover trim drawn over the first and last pages: cloth board edge, hinge groove and sheen.
export default function BookCover({ side }) {
  return (
    <div className="cover-trim" data-side={side} aria-hidden="true">
      <span className="cover-trim__hinge" />
    </div>
  );
}
