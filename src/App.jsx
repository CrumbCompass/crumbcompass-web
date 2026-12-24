import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserProvider } from './store/UserContext';
import { ReviewProvider } from './store/ReviewContext';
import { NotificationProvider } from './store/NotificationContext';
import NavBar from './components/NavBar';
import Footer from './components/Footer';
import AuthGuard from './components/AuthGuard';
import BakeryProfile from './views/BakeryProfile';
import NeighbourhoodBakeries from './views/NeighbourhoodBakeries';
import ProductProfile from './views/ProductProfile';
import Admin from './views/AdminDashboard';
import CookieBanner from './components/CookieBanner';
import RecoveryLinkRedirect from './components/RecoveryLinkRedirect';
import ScrollToTop from './components/ScrollToTop';

// Lazy load views for code splitting and performance
const HomePage = lazy(() => import('./views/Homepage'));
const ProductRating = lazy(() => import('./views/ProductRating'));
const BakeryRating = lazy(() => import('./views/BakeryRating'));
const AdminDashboard = lazy(() => import('./views/AdminDashboard'));
const Login = lazy(() => import('./views/Login'));
const SignUp = lazy(() => import('./views/SignUp'));
const ForgotPassword = lazy(() => import('./views/ForgotPassword'));
const ResetPassword = lazy(() => import('./views/ResetPassword'));
const BakeryRankings = lazy(() => import('./views/BakeryRankings'));
const ProductRankings = lazy(() => import('./views/ProductRankings'));
const ProductCategorySelection = lazy(() => import('./views/ProductCategorySelection'));
const UserProfile = lazy(() => import('./views/UserProfile'));
const PrivacyPolicy = lazy(() => import('./views/PrivacyPolicy'));
const PhotoCredits = lazy(() => import('./views/PhotoCredits'));
const NotFound = lazy(() => import('./views/NotFound'));

// Import CSS
import './styles/main.css';

// Loading component for Suspense fallback
const Loading = () => (
  <div className="loading-container">
    <div className="loading-spinner"></div>
    <p>Loading...</p>
  </div>
);

function App() {
  return (
    <Router>
      <UserProvider>
        <ReviewProvider>
          <NotificationProvider>
            <div className="app">
              <RecoveryLinkRedirect />
              <ScrollToTop />
              <a className="skip-link" href="#main-content">Skip to main content</a>
              <NavBar />

              <div className="content-section">
                <main className="app-content" id="main-content" tabIndex={-1}>
                  <Suspense fallback={<Loading />}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/product-rating" element={<ProductRating />} />
                      <Route path="/bakery-rating" element={<BakeryRating />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/signup" element={<SignUp />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password" element={<ResetPassword />} />
                      <Route path="/profile" element={<UserProfile />} />
                      <Route path="/bakery-rankings" element={<BakeryRankings />} />
                      <Route path="/product-categories" element={<ProductCategorySelection />} />
                      <Route path="/product-rankings" element={<ProductRankings />} />
                      <Route path="/product-rankings/:categoryId" element={<ProductRankings />} />
                      <Route path="/product-rankings/:categoryId/:subcategoryId" element={<ProductRankings />} />
                      <Route path="/bakery/:bakeryName" element={<BakeryProfile />} />
                      <Route path="/bakeries-in/:slug" element={<NeighbourhoodBakeries />} />
                      <Route path="/product/:productId" element={<ProductProfile />} />
                      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                      <Route path="/photo-credits" element={<PhotoCredits />} />
                      <Route path="/admin-dashboard/*" element={<AuthGuard><Admin /></AuthGuard>} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </main>
              </div>

              <CookieBanner />
              <Footer />
            </div>
          </NotificationProvider>
        </ReviewProvider>
      </UserProvider>
    </Router>
  );
}

export default App;