import { useEffect, useRef } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import PageHead from '../components/PageHead';
import AdminCategoriesManager from '../components/admin/AdminCategoriesManager';
import AdminBakeryReviewView from './admin/AdminBakeryReviewView';
import AdminBakeryView from './admin/AdminBakeryView';
import AdminProductReviewView from './admin/AdminProductReviewView';
import AdminProductView from './admin/AdminProductView';
import AdminUserView from './admin/AdminUserView';
import { useAdminDashboardViewModel, useAdminHomeViewModel } from '../viewmodels/useAdminDashboardViewModel';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const SECTIONS = [
  ['', 'Dashboard'],
  ['bakeries', 'Bakeries'],
  ['products', 'Products'],
  ['product-categories', 'Product Categories'],
  ['bakery-reviews', 'Bakery Reviews'],
  ['product-reviews', 'Product Reviews'],
  ['users', 'Users'],
];

const AdminHome = () => {
  const { status, counts, recent, retry } = useAdminHomeViewModel();

  if (status === 'loading') return <p className="admin-note" role="status">Loading…</p>;
  if (status === 'error') {
    return (
      <div className="error-message" role="alert">
        We couldn&apos;t load the dashboard. <button type="button" className="btn-link" onClick={retry}>Try again</button>
      </div>
    );
  }

  return (
    <div className="admin-home">
      <section aria-labelledby="admin-counts">
        <h2 id="admin-counts">Right now</h2>
        <ul className="admin-counts">
          {counts.map(({ label, value, held, to }) => (
            <li key={to}>
              <Link to={to}>{label}</Link>
              <span>{held > 0 && <em>{held} held by AI</em>} <strong>{value}</strong></span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="admin-recent">
        <h2 id="admin-recent">Newest reviews</h2>
        {recent.length === 0 ? (
          <p className="admin-note">No reviews yet.</p>
        ) : (
          <ul className="admin-counts">
            {recent.map((review) => (
              <li key={review.key}>
                <span>{review.name}<small>{review.by || 'Anonymous'}, {review.time}</small></span>
                <strong>{review.score}<span className="visually-hidden"> out of 10</span></strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

const AdminNav = () => {
  const { pathname } = useLocation();
  const ref = useRef(null);

  // On a phone the row of sections scrolls: keep the open one in view
  useEffect(() => {
    ref.current.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [pathname]);

  return (
    <nav ref={ref} className="admin-nav" aria-label="Admin sections">
      <ul>
        {SECTIONS.map(([path, label]) => (
          <li key={path}><NavLink to={`/admin-dashboard${path && `/${path}`}`} end={!path}>{label}</NavLink></li>
        ))}
      </ul>
    </nav>
  );
};

const AdminDashboard = () => {
  useDocumentMeta(staticPageMeta('/admin-dashboard'));
  const { currentUser, isLoading, logout } = useAdminDashboardViewModel();

  if (isLoading) return <div className="loading-container"><p role="status">Checking that you&apos;re logged in…</p></div>;
  if (!currentUser?.isAdmin) return <Navigate to="/" replace />;

  return (
    <div className="admin">
      <PageHead title="Admin">
        <div className="admin-user">
          <span>{currentUser.username}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>Log out</button>
        </div>
      </PageHead>
      <div className="wrap">
        <AdminNav />
        <Routes>
          <Route path="/" element={<AdminHome />} />
          <Route path="bakeries" element={<AdminBakeryView />} />
          <Route path="products" element={<AdminProductView />} />
          <Route path="users" element={<AdminUserView />} />
          <Route path="bakery-reviews" element={<AdminBakeryReviewView />} />
          <Route path="product-reviews" element={<AdminProductReviewView />} />
          <Route path="product-categories" element={<AdminCategoriesManager />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;
