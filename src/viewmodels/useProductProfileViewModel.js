import { useState, useEffect, useMemo } from 'react';
import apiClient from '../services/api';
import productService from '../services/productService';
import bakeryService from '../services/bakeryService';
import reviewService from '../services/reviewService';
import { Product } from '../models/Product';
import { Bakery } from '../models/Bakery';
import { ProductReview, ReviewSummary } from '../models/Review';
import { productMeta } from '../seo/meta';

export const useProductProfileViewModel = (productId) => {
  const [product, setProduct] = useState(null);
  const [bakery, setBakery] = useState(null);
  const [productReviews, setProductReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('reviews');

  useEffect(() => {
    const fetchProductData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const productData = await productService.getById(productId);
        const productModel = Product.fromApiResponse(productData);
        setProduct(productModel);

        // Optional: the page works without the AI summary.
        reviewService.getProductReviewSummary(productId)
          .then((data) => setReviewSummary(ReviewSummary.fromApiResponse(data)))
          .catch(() => setReviewSummary(null));
        
        if (productModel.categoryId) {
          try {
            const categoryRes = await apiClient.get(`/categories/${productModel.categoryId}`, true);
            if (categoryRes) {
              productModel.category = categoryRes;
            }
            
            if (productModel.subcategoryId) {
              const subcategoryRes = await apiClient.get(`/categories/subcategories/${productModel.subcategoryId}`, true);
              if (subcategoryRes) {
                productModel.subcategory = subcategoryRes;
              }
            }
          } catch (err) {
            console.error('Error fetching category data:', err);
          }
        }
        
        if (productModel.bakeryId) {
          const [bakeryData, similarData, reviewsData] = await Promise.all([
            bakeryService.getById(productModel.bakeryId),
            productService.getProductsByBakery(productModel.bakeryId),
            reviewService.getProductReviewsByProduct(productId)
          ]);
          
          setBakery(Bakery.fromApiResponse(bakeryData));
          setSimilarProducts((Array.isArray(similarData) ? similarData : (similarData?.products || []))
            .filter(p => p.id !== parseInt(productId))
            .slice(0, 3)
            .map(p => Product.fromApiResponse(p)));
          
          // Debug the raw reviews data from API
          console.log("Raw product reviews from API:", reviewsData);
          
          const reviewList = Array.isArray(reviewsData) ? reviewsData : reviewsData?.productReviews;
          if (reviewList) {
            const reviews = reviewList.map(r => {

              const username = r.username || 
                    (r.user && r.user.username) || 
                    (r.userId ? `User ${r.userId}` : 'Anonymous');
              // Map directly from API response data
              return {
                id: r.id,
                review: r.review,
                username: username,
                created_at: r.created_at,
                overallRating: Number(r.overallRating) || 0,
                tasteRating: Number(r.tasteRating) || 0,
                priceRating: Number(r.priceRating) || 0,
                presentationRating: Number(r.presentationRating) || 0,
                userId: r.userId || null
              };
            });
            
            console.log("Processed reviews with direct mapping:", reviews);
            setProductReviews(reviews);
          } else {
            console.warn("No product reviews found in API response");
            setProductReviews([]);
          }
        }
      } catch (error) {
        console.error("Error fetching product data:", error);
        setError('Failed to load product information');
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProductData();
    }
  }, [productId]);

  const calculateRatings = () => {
    if (!productReviews || productReviews.length === 0) {
      return {
        overall: 0,
        taste: 0,
        price: 0,
        presentation: 0
      };
    }
    
    console.log("Reviews being used for rating calculation:", productReviews);
    
    // First check if these properties exist in our reviews
    const firstReview = productReviews[0];
    console.log("First review properties:", {
      "overallRating": firstReview.overallRating,
      "tasteRating": firstReview.tasteRating,
      "priceRating": firstReview.priceRating,
      "presentationRating": firstReview.presentationRating,
    });
    
    // Calculate sum of all ratings
    let totalOverall = 0;
    let totalTaste = 0;
    let totalPrice = 0;
    let totalPresentation = 0;
    let countOverall = 0;
    let countTaste = 0;
    let countPrice = 0;
    let countPresentation = 0;
    
    productReviews.forEach(review => {
      // Log each review's properties for debugging
      console.log('Review %s ratings:', review.id, {
        overall: review.overallRating,
        taste: review.tasteRating,
        price: review.priceRating,
        presentation: review.presentationRating
      });
      
      // Handle overall rating
      if (review.overallRating && review.overallRating > 0) {
        totalOverall += Number(review.overallRating);
        countOverall++;
      }
      
      // Handle taste rating
      if (review.tasteRating && review.tasteRating > 0) {
        totalTaste += Number(review.tasteRating);
        countTaste++;
      }
      
      // Handle price rating
      if (review.priceRating && review.priceRating > 0) {
        totalPrice += Number(review.priceRating);
        countPrice++;
      }
      
      // Handle presentation rating
      if (review.presentationRating && review.presentationRating > 0) {
        totalPresentation += Number(review.presentationRating);
        countPresentation++;
      }
    });
    
    // Calculate averages
    const result = {
      overall: countOverall > 0 ? totalOverall / countOverall : 0,
      taste: countTaste > 0 ? totalTaste / countTaste : 0,
      price: countPrice > 0 ? totalPrice / countPrice : 0,
      presentation: countPresentation > 0 ? totalPresentation / countPresentation : 0
    };
    
    console.log("Final calculated ratings:", result);
    return result;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Title, description and JSON-LD for this page (see src/seo), rated from
  // the same reviews the page shows.
  const pageMeta = useMemo(() => {
    if (!product) return null;
    const rated = productReviews.filter((r) => r.overallRating > 0);
    const average = rated.length
      ? rated.reduce((sum, r) => sum + r.overallRating, 0) / rated.length
      : null;
    return productMeta({ ...product, averageRating: average, reviewCount: rated.length }, bakery);
  }, [product, bakery, productReviews]);

  return {
    product,
    pageMeta,
    bakery,
    productReviews,
    reviewSummary,
    similarProducts,
    loading,
    error,
    activeTab,
    setActiveTab,
    calculateRatings,
    formatDate
  };
};