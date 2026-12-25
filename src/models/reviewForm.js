// The rules of the rating form, as plain functions.

export const COMMENT_MAX = 480;

// The API refuses a review without text. Set this to false once `review` is optional there.
export const COMMENT_REQUIRED = true;

// Optional scores per kind: [API field, label]
export const SUB_SCORES = {
  bakery: [
    ['serviceRating', 'Service'],
    ['priceRating', 'Price'],
    ['atmosphereRating', 'Atmosphere'],
    ['locationRating', 'Location'],
  ],
  product: [
    ['tasteRating', 'Taste'],
    ['priceRating', 'Price'],
    ['presentationRating', 'Presentation'],
  ],
};

// { field: message } for everything that stops the form, in the order of the page
export const reviewErrors = ({ score, comment }) => ({
  ...(!score && { score: 'Pick a score from 1 to 10.' }),
  ...(COMMENT_REQUIRED && !comment.trim() && { comment: 'Write a line about it first.' }),
});

// What the API gets. Scores and text that aren't filled in are left out.
export const reviewPayload = ({ kind, item, score, subScores, comment }) => {
  const text = comment.trim();
  return {
    [kind === 'bakery' ? 'bakeryId' : 'productId']: item.id,
    overallRating: score,
    ...Object.fromEntries(
      SUB_SCORES[kind].filter(([field]) => subScores[field]).map(([field]) => [field, subScores[field]]),
    ),
    ...(text && { review: text }),
  };
};
