export class Review {
    constructor(data) {
      this.id = data.id;
      this.review = data.review;
      this.overallRating = data.overallRating;
      this.userId = data.userId;
      this.created_at = data.created_at;
      // 'approved' (public), 'pending' (held by AI moderation for an admin) or 'rejected'
      this.status = data.status || 'approved';
      this.moderationReason = data.moderationReason || null;
      
      // The API sends username; older shapes nest it under user.
      if (data.username) {
        this.username = data.username;
      } else if (data.user && data.user.username) {
        this.username = data.user.username;
      } else if (data.userId) {
        // If we have a userId, use it to generate a display name
        this.username = `User ${data.userId}`;
      } else {
        this.username = 'Anonymous';
      }
    }
    
    static fromApiResponse(data) {
      return new this(data); // the subclass, so its own scores are kept
    }
  }
  
  export class BakeryReview extends Review {
    constructor(data) {
      super(data);
      this.serviceRating = data.serviceRating;
      this.priceRating = data.priceRating;
      this.atmosphereRating = data.atmosphereRating;
      this.locationRating = data.locationRating;
      this.bakeryId = data.bakeryId;
      this.bakery_name = data.bakery_name;
    }
  }
  
  export class ProductReview extends Review {
    constructor(data) {
      super(data);
      this.tasteRating = data.tasteRating;
      this.priceRating = data.priceRating;
      this.presentationRating = data.presentationRating;
      this.productId = data.productId;
      this.product_name = data.product_name;
    }
  }

/** AI summary of a bakery's or product's approved reviews (null text until one exists). */
export class ReviewSummary {
  constructor(data = {}) {
    this.summary = data.summary || null;
    this.reviewCount = data.reviewCount || 0;
    this.generatedAt = data.generatedAt || null;
  }

  static fromApiResponse(data) {
    return new ReviewSummary(data || {});
  }
}

/** Confirmation text after posting a review: held reviews wait for an admin. */
export const reviewSubmittedMessage = (response, kind) =>
  response?.status === 'pending'
    ? `Thanks! Your ${kind} review will appear once an admin has checked it.`
    : `Your ${kind} review has been published!`;
