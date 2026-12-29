// The order reviews show in. The first one Google sends that is short enough to
// read as a headline leads, in large type. The rest go from short to long, so
// two of a similar length sit side by side. No word of a review is ever cut.
export const LEAD_LENGTH = 340

export function arrangeReviews(reviews = []) {
  const written = reviews.filter((review) => review.text?.trim())
  const lead = written.find((review) => review.text.length <= LEAD_LENGTH) || null
  const rest = written.filter((review) => review !== lead).sort((a, b) => a.text.length - b.text.length)
  return { lead, rest }
}
