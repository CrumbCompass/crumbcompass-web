import { useState, useEffect } from 'react';
import { useProductCategoryViewModel } from '../viewmodels/useProductCategoryViewModel';
import artCardamom from '../assets/cat-cardamom.webp';
import artKanelsnegl from '../assets/cat-kanelsnegl.webp';
import artTebirkes from '../assets/cat-tebirkes.webp';
import artCroissant from '../assets/cat-croissant.webp';
import artSourdough from '../assets/cat-sourdough.webp';
import artCookie from '../assets/cat-cookie.webp';
import artFlatlay from '../assets/flatlay.webp';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

// Map a category/product name to its Morning Light artwork by keyword
const CATEGORY_ART = [
  [/cardamom|kardemomme/i, artCardamom],
  [/kanel|cinnamon|snegl|swirl/i, artKanelsnegl],
  [/birkes|poppy|seed/i, artTebirkes],
  [/croissant|vienn|lamin|pastr/i, artCroissant],
  [/bread|brød|sourdough|surdej|loaf|rye|rug/i, artSourdough],
  [/cookie|småkage|biscuit/i, artCookie],
];

const categoryArt = (name = '') =>
  (CATEGORY_ART.find(([re]) => re.test(name)) || [null, artFlatlay])[1];

const ProductCategorySelection = () => {
  useDocumentMeta(staticPageMeta('/product-categories'));
  const {
    categories,
    activeCategory,
    loading,
    error,
    handleMouseEnter,
    handleMouseLeave,
    navigateToSubcategory,
    getCategorySubcategories
  } = useProductCategoryViewModel();
  
  const [isMobile, setIsMobile] = useState(false);

  // Check for mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  const handleCategoryClick = (categoryId, e) => {
    if (isMobile) {
      e.preventDefault();
      handleMouseEnter(categoryId === activeCategory ? null : categoryId);
    }
  };

  const handleSubcategoryClick = (categoryId, subcategoryId, e) => {
    e.preventDefault();
    console.log(`Clicked: category=${categoryId}, subcategory=${subcategoryId}`);
    navigateToSubcategory(categoryId, subcategoryId);
  };

  return (
    <div className="container">
      <div className="category-selection-header">
        <p className="category-selection-eyebrow">Pastry rankings</p>
        <h1>Product Categories</h1>
        <p>Browse our product categories and discover the best-rated Danish products</p>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading categories...</p>
        </div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="category-grid">
          {categories.map((category) => (
            <div 
              key={category.id}
              className={`category-card ${activeCategory === category.id ? 'active' : ''}`}
              onMouseEnter={!isMobile ? () => handleMouseEnter(category.id) : undefined}
              onMouseLeave={!isMobile ? handleMouseLeave : undefined}
              onClick={(e) => handleCategoryClick(category.id, e)}
            >
              <div
                className="category-content"
                style={{ backgroundImage: `url(${categoryArt(category.name)})` }}
              >
                <h2>{category.name}</h2>
                <p>{category.description}</p>
              </div>

              {/* Subcategory overlay */}
              <div className="subcategory-overlay" style={{ display: activeCategory === category.id ? undefined : 'none' }}>
                <h3>Select a type</h3>
                <ul className="subcategory-list">
                  {getCategorySubcategories(category.id).map((subcategory) => (
                    <li key={subcategory.id}>
                      <a 
                        href="#" 
                        className="subcategory-link"
                        onClick={(e) => handleSubcategoryClick(category.id, subcategory.id, e)}
                      >
                        {subcategory.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductCategorySelection;