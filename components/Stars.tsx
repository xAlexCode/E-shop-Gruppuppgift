// A rating 1–5 as five stars, where the first `rating` stars are filled in.
// Used for the average rating and the reviews on /viner/[slug], and on /konto/recensioner.
// role="img" makes a screen reader read the label, e.g. "4 av 5", instead of five stars.
export default function Stars({ rating }: { rating: number }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <span role="img" aria-label={`${rating} av 5`}>
      {stars.map((star) => (
        <span key={star} className={star <= rating ? "text-accent" : "text-line"}>
          ★
        </span>
      ))}
    </span>
  );
}
