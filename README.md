# CrumbCompass Web Frontend

React + Vite frontend for the CrumbCompass bakery review system.

**Status**: ✅ **Ready for Integration** - Extracted from monorepo, configured for FastAPI backend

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

- **Framework**: React 18
- **Build Tool**: Vite 6.2
- **Routing**: React Router DOM 6
- **Styling**: Custom CSS with component-based architecture
- **Icons**: Lucide React
- **State Management**: React Context API
- **HTTP Client**: Fetch API
- **Code Quality**: ESLint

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

# Run Cucumber tests
npm run test:cucumber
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

### Production
If the API is on a separate host, set `VITE_API_BASE_URL` to its versioned root:
```env
VITE_API_BASE_URL=https://api.crumbcompass.com/api/v1
```

---

## 📦 Build & Deployment

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### Deployment Options

#### Option 1: Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

#### Option 2: Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod
```

#### Option 3: Static Hosting (AWS S3, CloudFront, etc.)
Upload the `dist/` folder to your static hosting provider.

### Environment Variables in Production
Configure these in your hosting platform's dashboard:
- `VITE_API_BASE_URL` - Your deployed backend URL
- `VITE_THEME` - light or dark
- `VITE_PAGE_SIZE` - Default pagination size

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
Dark and light themes configurable via `VITE_THEME`:
```css
/* CSS variables in :root */
--primary-color: #...
--background-color: #...
--text-color: #...
```

---

## 🧪 Testing

### Before opening a PR
```bash
npm run lint    # 0 errors required
npm run build
```

### Cucumber E2E Tests
```bash
npm run test:cucumber
```

Tests are located in:
- `/features/` - Gherkin feature files
- `/features/step_definitions/` - Step implementations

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
