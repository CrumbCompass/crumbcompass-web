import { useState, useEffect, useCallback, useMemo } from 'react';
import apiClient from '../services/api';
import { Bakery } from '../models/Bakery';
import { Product } from '../models/Product';
import { BakeryReview, ReviewSummary } from '../models/Review';
import reviewService from '../services/reviewService';
import { bakeryMeta } from '../seo/meta';
import { neighbourhoodOf, neighbourhoodPath } from '../seo/neighbourhoods';

export const useBakeryProfileViewModel = (bakeryName) => {
  const [bakery, setBakery] = useState(null);
  const [bakeryProducts, setBakeryProducts] = useState([]);
  const [bakeryReviews, setBakeryReviews] = useState([]);
  const [bakeryStats, setBakeryStats] = useState(null);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    if (!bakeryName) return;
    let cancelled = false;

    const fetchBakeryData = async () => {
      setLoading(true);
      setError(null);

      try {
        let bakeryId;

        // Resolve the bakery id dynamically from the API by slug
        {
          // Get all bakeries for slug or partial match
          const allResp = await apiClient.get('/bakeries', true);
          const allBakeries = Array.isArray(allResp) ? allResp : (allResp?.bakeries || []);

          // Try exact slug match
          const slug = bakeryName.toLowerCase();
          let match = allBakeries.find(b => b.name.toLowerCase().replace(/\s+/g, '-') === slug);

          // Fallback to partial name
          if (!match) {
            const formatted = bakeryName.replace(/-/g, ' ').toLowerCase();
            match = allBakeries.find(b => b.name.toLowerCase().includes(formatted));
          }

          // Use search endpoint as last resort
          if (!match) {
            const searchResp = await apiClient.get(
              `/bakeries?search=${encodeURIComponent(bakeryName.replace(/-/g, ' '))}`,
              true
            );
            match = (Array.isArray(searchResp) ? searchResp : (searchResp?.bakeries || []))[0];
          }

          bakeryId = match?.id;
        }

        if (!bakeryId) throw new Error('Bakery not found');

        // Fetch bakery data, stats, and reviews
        const [bakeryData, statsData, productsData, reviewsData, summaryData] = await Promise.all([
          apiClient.get(`/bakeries/${bakeryId}`, true),
          apiClient.get(`/bakeries/${bakeryId}/stats`, true),
          apiClient.get(`/bakeries/${bakeryId}/products`, true),
          apiClient.get(`/reviews/bakery/bakery/${bakeryId}`, true),
          // Optional: the page works without the AI summary.
          reviewService.getBakeryReviewSummary(bakeryId).catch(() => null)
        ]);

        if (cancelled) return;

        setReviewSummary(ReviewSummary.fromApiResponse(summaryData));

        // Process bakery and reviews data
        setBakery(Bakery.fromApiResponse(bakeryData));
        setBakeryStats(statsData);
        setBakeryReviews((Array.isArray(reviewsData) ? reviewsData : (reviewsData?.bakeryReviews || [])).map(BakeryReview.fromApiResponse));

        // Get product data
        const products = (Array.isArray(productsData) ? productsData : (productsData?.products || [])).map(Product.fromApiResponse);
        
        // Fetch product reviews to extract ratings
        const enhancedProducts = await Promise.all(
          products.map(async (product) => {
            try {
              // Fetch product reviews
              const reviewsResponse = await apiClient.get(`/reviews/product/product/${product.id}`, true);
              const reviews = Array.isArray(reviewsResponse) ? reviewsResponse : (reviewsResponse?.productReviews || []);
              
              // Calculate average rating if there are reviews
              let totalRating = 0;
              let reviewCount = 0;
              
              reviews.forEach(review => {
                if (review.overallRating) {
                  totalRating += review.overallRating;
                  reviewCount++;
                }
              });
              
              const avgRating = reviewCount > 0 ? totalRating / reviewCount : 0;
              
              // Return enhanced product with rating
              return {
                ...product,
                rating: avgRating,
                average_rating: avgRating,
                review_count: reviewCount
              };
            } catch (error) {
              console.error('Error fetching reviews for product %s:', product.id, error);
              return product; // Return original product if fetch fails
            }
          })
        );
        
        // Set products with ratings
        setBakeryProducts(enhancedProducts);
      } catch (err) {
        if (!cancelled) {
          console.error('Error fetching bakery data:', err);
          setError('Failed to load bakery information');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchBakeryData();
    return () => { cancelled = true; };
  }, [bakeryName]);

  // Get top rated products (already sorted by rating)
  const getTopRatedProducts = useCallback(() => {
    if (!bakeryProducts || bakeryProducts.length === 0) {
      return [];
    }

    return bakeryProducts
      .toSorted((a, b) => {
        const ratingA = a.rating || a.average_rating || 0;
        const ratingB = b.rating || b.average_rating || 0;
        return ratingB - ratingA;
      })
      .slice(0, 5);
  }, [bakeryProducts]);

  const formatDate = useCallback((dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }, []);

  // Title, description and JSON-LD for this page (see src/seo). The rating
  // comes from /stats, which is what the page itself shows.
  const pageMeta = useMemo(() => {
    if (!bakery) return null;
    return bakeryMeta(
      {
        ...bakery,
        averageRating: bakeryStats?.average_rating,
        reviewCount: bakeryStats?.review_count,
      },
      bakeryProducts
    );
  }, [bakery, bakeryStats, bakeryProducts]);

  // Link to "Best bakeries in <neighbourhood>", or null outside the mapped areas
  const neighbourhood = useMemo(() => {
    const area = bakery ? neighbourhoodOf(bakery.zipCode) : null;
    const path = neighbourhoodPath(area);
    return path ? { name: area.short, path } : null;
  }, [bakery]);

  return {
    bakery,
    pageMeta,
    neighbourhood,
    bakeryProducts,
    bakeryReviews,
    bakeryStats,
    reviewSummary,
    loading,
    error,
    activeTab,
    setActiveTab,
    getTopRatedProducts,
    formatDate
  };
};