# CrumbCompass Web Frontend

React + Vite frontend for the CrumbCompass bakery review system.

**Status**: Staging is live on Vercel (deployed from `main` by GitHub Actions). Production (`crumbcompass.dk`) is not set up yet. Hosting details: [crumbcompass-docs `DEPLOY.md`](https://github.com/CrumbCompass/crumbcompass-docs/blob/main/DEPLOY.md).

---

## 🎯 Overview

This is the web frontend for CrumbCompass, a bakery and bakery product review platform. The application allows users to:
- Browse and search bakeries and products
- Create and manage reviews
- View rankings and ratings
- Manage user profiles
- Admin dashboard for content management

---

## 🏗️ Tech Stack

- **Framework**: React 19
- **Build Tool**: Vite 8, then `scripts/prerender.mjs` (static HTML, meta, JSON-LD, `sitemap.xml`, `llms.txt` per public page)
- **Routing**: React Router DOM 7
- **Styling**: Custom CSS with component-based architecture
- **Icons**: Lucide React
- **State Management**: React Context API
- **HTTP Client**: Fetch API
- **Code Quality**: ESLint 10, Vitest unit tests

---

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── AuthGuard.jsx
│   ├── Button.jsx
│   ├── Modal.jsx
│   ├── NavBar.jsx
│   ├── RatingComponent.jsx
│   ├── ReviewCard.jsx
│   └── admin/          # Admin-specific components
│
├── views/              # Page-level components
│   ├── Homepage.jsx
│   ├── BakeryProfile.jsx
│   ├── BakeryRankings.jsx
│   ├── BakeryRating.jsx
│   ├── ProductProfile.jsx
│   ├── ProductRankings.jsx
│   ├── ProductRating.jsx
│   ├── UserProfile.jsx
│   ├── Login.jsx
│   ├── SignUp.jsx
│   ├── AdminDashboard.jsx
│   └── PrivacyPolicy.jsx
│
├── viewmodels/         # Business logic layer (MVVM pattern)
│   ├── useHomeViewModel.js
│   ├── useBakeryProfileViewModel.js
│   ├── useProductProfileViewModel.js
│   └── ...
│
├── services/           # API service layer
│   ├── api.js          # Base API configuration
│   ├── baseService.js  # Common service methods
│   ├── bakeryService.js
│   ├── productService.js
│   ├── reviewService.js
│   └── userService.js
│
├── store/              # Global state management (Context API)
│   ├── UserContext.jsx
│   ├── ReviewContext.jsx
│   └── NotificationContext.jsx
│
├── models/             # Data models and types
│   ├── Bakery.js
│   ├── Product.js
│   ├── Review.js
│   ├── User.js
│   └── SearchResult.js
│
├── styles/             # CSS styling
│   ├── main.css
│   ├── core/          # Base styles
│   ├── components/    # Component styles
│   ├── views/         # View styles
│   ├── shared/        # Shared utilities
│   └── responsive/    # Media queries
│
├── hooks/              # Custom React hooks
│   └── useProductCategories.js
│
├── assets/             # Static assets (images, icons)
├── config.js           # Environment configuration
├── App.jsx             # Main app component
└── main.jsx            # App entry point
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (recommended: 20+)
- npm or yarn
- CrumbCompass FastAPI backend running (see backend README)

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env` if needed:
```env
# Leave empty to use /api/v1 on the same host (Vite proxy / nginx forward it)
VITE_API_BASE_URL=

# Application theme
VITE_THEME=light

# Default pagination size
VITE_PAGE_SIZE=10
```

### 3. Start Development Server

```bash
npm run dev
```

The app will be available at: [http://localhost:5173](http://localhost:5173)

### 4. Start the Backend

Make sure the FastAPI backend is running on port 8000:
```bash
cd ../crumbcompass-backend-new
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

---

## 📋 API Integration

The frontend expects the FastAPI backend to be running on `http://localhost:8000` during development.

### Vite Proxy Configuration

The development server proxies API requests to avoid CORS issues:

```javascript
// vite.config.js
proxy: {
  '/api': { target: 'http://localhost:8000' },
}
```

### Backend API Structure

The FastAPI backend serves all routes under `/api/v1/`:
- Auth: `/api/v1/auth/*`
- Bakeries: `/api/v1/bakeries/*`
- Products: `/api/v1/products/*`
- Categories: `/api/v1/categories/*`
- Reviews: `/api/v1/reviews/*` (bakery + product)
- Users: `/api/v1/users/*`

---

## 🏛️ Architecture Pattern

This application follows the **MVVM (Model-View-ViewModel)** pattern:

### Model
Data structures and business entities:
- `src/models/Bakery.js`
- `src/models/Product.js`
- `src/models/Review.js`

### View
React components that render UI:
- `src/views/` - Page components
- `src/components/` - Reusable UI components

### ViewModel
Custom hooks that manage view state and business logic:
- `src/viewmodels/useBakeryProfileViewModel.js`
- `src/viewmodels/useProductRankingsViewModel.js`

### Service Layer
API communication abstraction:
- `src/services/bakeryService.js`
- `src/services/productService.js`

This separation ensures:
- **Testability**: Each layer can be tested independently
- **Reusability**: ViewModels can be shared across views
- **Maintainability**: Clear separation of concerns

---

## 🛠️ Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter (must report 0 errors; warnings are tolerated for now)
npm run lint

# Run unit tests
npm test
```

---

## 🔑 Key Features

### User Features
- Browse bakeries and products with search and filtering
- View detailed bakery and product profiles
- Create, edit, and delete reviews
- Rate bakeries and products (1-5 stars)
- View rankings and statistics
- User authentication and profile management
- Cookie consent and privacy settings

### Admin Features
- Admin dashboard with analytics
- Manage bakeries, products, and categories
- Moderate user reviews
- View system statistics

### Technical Features
- Responsive design (mobile, tablet, desktop)
- Client-side routing with React Router
- Context-based state management
- Cookie consent banner (GDPR-compliant)
- Form validation
- Error handling and notifications
- Protected routes with authentication guards

---

## 🌐 Environment Configuration

### Development
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- API Proxy: Configured in `vite.config.js`

### Staging / production
The hosted site keeps calling the relative `/api/v1`: `vercel.json` forwards `/api/*` to the backend on Render, so no CORS setup is needed. It also sends a shared-secret header (Vercel env var `ORIGIN_SECRET`) so the backend can trust the visitor's IP for rate limits (details: crumbcompass-docs `DEPLOY.md`). Only set `VITE_API_BASE_URL` (the API's versioned root, e.g. `https://<host>/api/v1`) when the web is served without that rewrite.

---

## 📦 Build & Deployment

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### Deployment

After CI passes on `main`, `.github/workflows/deploy-staging.yml` builds with the Vercel CLI and deploys to the Vercel project `crumbcompass-web` (it can also be run by hand from the Actions tab). The build reads `PRERENDER_API_URL` from the Vercel project so bakery and product pages are prerendered; without it they are skipped. `.github/workflows/daily-rebuild.yml` rebuilds the live commit once a day so those pages keep up with the ratings. Setup, secrets and the production plan: [crumbcompass-docs `DEPLOY.md`](https://github.com/CrumbCompass/crumbcompass-docs/blob/main/DEPLOY.md) and [`CI.md`](https://github.com/CrumbCompass/crumbcompass-docs/blob/main/CI.md).

---

## 🔐 Authentication

The frontend uses the Supabase Auth system (via the FastAPI backend):

### Auth Flow
1. User logs in via `/login`
2. Backend validates credentials with Supabase
3. Backend returns JWT access token
4. Frontend stores token in localStorage
5. Token included in `Authorization` header for protected requests

### Protected Routes
Routes requiring authentication:
- `/user/profile`
- `/bakery/:id/rate`
- `/product/:id/rate`
- `/admin/*` (requires admin role)

---

## 🎨 Styling

The application uses a custom CSS architecture:

### Core Principles
- Component-scoped styles
- CSS custom properties for theming
- Mobile-first responsive design
- BEM-like naming convention

### Theme Support
Dark mode follows the system setting; a saved choice is applied by an inline script in `index.html` before first paint. Tokens live in `src/styles/core/variables.css`, themes via `:root[data-theme]`.

---

## 🧪 Testing

### Before opening a PR
```bash
npm run lint    # 0 errors required
npm test        # Vitest unit tests (src/**/*.test.js)
npm run build
```

End-to-end tests live in the `crumbcompass-e2e-tests` repo.

---

## 🐛 Troubleshooting

### API Connection Issues
```
Error: Failed to fetch
```
**Solution**: Ensure the FastAPI backend is running on port 8000

### CORS Errors
**Solution**: Check `BACKEND_CORS_ORIGINS` in backend `.env`:
```env
BACKEND_CORS_ORIGINS=["http://localhost:5173"]
```

### Build Errors
```
Error: Cannot find module '@/...'
```
**Solution**: Check path alias in `vite.config.js`:
```javascript
resolve: {
  alias: { '@': resolve(__dirname, 'src') }
}
```

---

## 📝 Migration from Flask to FastAPI Backend

This frontend was originally built for a Flask backend and has been updated to work with the new FastAPI backend.

### What Changed
- Vite proxy targets updated: `5000` → `8000`
- API routes now include `/api/v1/` prefix
- Backend CORS configuration updated
- Environment variable structure aligned

### No legacy aliases
The Flask-era alias URLs (`/bakeryreviews/*`, `/bakeries/create`, ...) were removed from the backend in December 2026.
The web calls `/api/v1/...` directly; the Vite proxy and nginx only forward `/api`. Web and backend must be deployed together when the API contract changes.

---

## 📚 Additional Resources

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [React Router Documentation](https://reactrouter.com/)
- [FastAPI Backend Documentation](../crumbcompass-backend-new/README-FASTAPI.md)

---

## 🤝 Contributing

1. Create a feature branch from `main`
2. Make your changes following the existing patterns
3. Test locally with the FastAPI backend
4. Submit a pull request

---

## 📄 License

This project is part of the CrumbCompass platform.

---

**Last Updated**: 2025-12-24
**Status**: Ready for integration testing with FastAPI backend
