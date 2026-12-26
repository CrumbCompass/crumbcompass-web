import { API_BASE_URL } from '../config';

// What visitors read when a request fails without an answer they can use.
export const TOO_SLOW = 'This is taking too long. Wait a moment and try again.';
export const UNREACHABLE = "We couldn't reach the site. Check your connection and try again.";
export const OUR_SIDE = 'Something went wrong on our side. Try again in a moment.';

/** True when nobody answered in time: the server may still have done the work. */
export const isTimeout = (error) => error?.name === 'AbortError';

// `temporary`: the same request can work later, so it says nothing about the login.
const temporaryError = (message, cause) => Object.assign(new Error(message, { cause }), { temporary: true });

/**
 * Enhanced API client for making requests to the backend
 * Features:
 * - Token-based authentication
 * - Comprehensive error handling
 * - Session timeout management
 * - Token refresh
 * - Request timeout control
 * - Request cancellation support
 * - Configurable logging
 * - Improved caching for frequently accessed endpoints
 */
class ApiClient {
  constructor(options = {}) {
    this.baseUrl = API_BASE_URL;
    this.tokenKey = 'access_token';
    this.refreshTokenKey = 'refresh_token';
    this.defaultTimeout = options.timeout || 75000; // a sleeping server needs about a minute
    this.enableLogging = options.logging ?? !import.meta.env.PROD;
    this.pendingRequests = new Map();
    this.refreshPromise = null;

    // Requests that take longer than this show "still working" (SlowNotice.jsx)
    this.slowAfter = options.slowAfter || 6000;
    this.slowRequests = 0;
    this.slowListeners = new Set();
    
    // Cache for common API calls
    this.cache = new Map();
    this.cacheVersion = 0; // goes up when the cache is cleared
    this.cacheTTL = options.cacheTTL || 300000; // 5 minutes default cache TTL
    
    // Endpoints that should be cached by default
    this.cacheableEndpoints = [
      '/bakeries/top',
      '/categories',
      '/products',
      '/bakeries'
    ];
  }

  /**
   * Check if an endpoint should be cached
   * @private
   */
  _isCacheable(url) {
    return this.cacheableEndpoints.some(endpoint => url.includes(endpoint));
  }

  /**
   * Get cached response if available and not expired
   * @private
   */
  _getCachedResponse(cacheKey) {
    if (this.cache.has(cacheKey)) {
      const { data, timestamp } = this.cache.get(cacheKey);
      const now = Date.now();
      if (now - timestamp < this.cacheTTL) {
        this._log(`Cache hit for: ${cacheKey}`);
        return data;
      } else {
        // Cache expired
        this.cache.delete(cacheKey);
      }
    }
    return null;
  }

  /**
   * Store response in cache
   * @private
   */
  _setCachedResponse(cacheKey, data) {
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });
  }

  /**
   * Clear cache for a specific endpoint or all cache if no endpoint provided
   */
  clearCache(endpoint) {
    this.cacheVersion += 1;
    if (endpoint) {
      // Clear specific endpoint cache entries
      for (const key of this.cache.keys()) {
        if (key.includes(endpoint)) {
          this.cache.delete(key);
        }
      }
    } else {
      // Clear all cache
      this.cache.clear();
    }
  }

  /** For useSyncExternalStore: is a request taking long right now? */
  onSlowChange = (listener) => {
    this.slowListeners.add(listener);
    return () => this.slowListeners.delete(listener);
  };

  isSlow = () => this.slowRequests > 0;

  _countSlow(change) {
    this.slowRequests += change;
    this.slowListeners.forEach((listener) => listener());
  }

  /**
   * Core request method with enhanced features
   */
  async request(url, options = {}) {
    const requestId = Date.now().toString() + Math.random().toString(36).substring(2);
    const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
    const token = localStorage.getItem(this.tokenKey);
    const controller = new AbortController();
    
    // Store abort controller to allow cancellation
    this.pendingRequests.set(requestId, controller);
    
    // Configure request timeout
    const timeoutId = setTimeout(() => {
      controller.abort();
      this.pendingRequests.delete(requestId);
    }, options.timeout || this.defaultTimeout);
    
    // Check if we should use cache
    const useCache = options.useCache !== false && this._isCacheable(url) && options.method !== 'POST' && options.method !== 'PUT' && options.method !== 'PATCH' && options.method !== 'DELETE';
    
    // Generate cache key based on URL and any query parameters
    const cacheKey = useCache ? `${url}${options.body ? JSON.stringify(options.body) : ''}` : null;
    
    // Return cached response if available
    if (useCache && cacheKey) {
      const cachedResponse = this._getCachedResponse(cacheKey);
      if (cachedResponse) {
        // Clean up timeout and request tracking
        clearTimeout(timeoutId);
        this.pendingRequests.delete(requestId);
        return cachedResponse;
      }
    }
    
    this._log(`API Request: ${options.method || 'GET'} ${url}`);
    const { cacheVersion } = this;

    const headers = {
      ...options.headers,
    };

    // Only set Content-Type if body is JSON (not FormData)
    if (options.body && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    // Attach Bearer token if available
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    let countedSlow = false;
    const slowTimer = setTimeout(() => {
      countedSlow = true;
      this._countSlow(1);
    }, this.slowAfter);

    try {
      const response = await fetch(fullUrl, {
        ...options,
        headers,
        mode: 'cors', // for cross-origin requests
        signal: controller.signal
      });

      // Handle response status
      if (!response.ok) {
        // Check if this is an auth endpoint - don't redirect for login/register
        const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/reset-password');
        
        // Handle authentication errors
        if (response.status === 401) {
          if (isAuthEndpoint) {
            // For auth endpoints, just throw the error without redirecting
            throw await this._responseError(response);
          } else {
            // For other endpoints, try token refresh
            const refreshToken = localStorage.getItem(this.refreshTokenKey);
            if (refreshToken && !options.isRefreshRequest) {
              try {
                await this._refreshAuth();
                // Retry the original request with new token
                return this.request(url, options);
              } catch (refreshError) {
                this._log('Token refresh failed', refreshError);
                // No answer is not a no: keep the login for the next try
                if (refreshError.temporary) throw refreshError;
                this._handleSessionExpiration();
              }
            } else if (!options.isRefreshRequest) {
              // No refresh token. A refused refresh is handled above, by the request that needed it
              this._handleSessionExpiration();
            }
          }
        }

        // Parse and throw error for other status codes
        throw await this._responseError(response);
      }

      // 204 has no body, also when the API labels it as JSON (every delete)
      if (response.status === 204) return null;

      // Parse response based on content type
      const contentType = response.headers.get('content-type');
      let parsedResponse;
      
      if (contentType && contentType.includes('application/json')) {
        parsedResponse = await response.json();
      } else if (contentType && contentType.includes('text/')) {
        parsedResponse = await response.text();
      } else if (contentType && contentType.includes('application/octet-stream')) {
        parsedResponse = await response.blob();
      } else {
        // Handle unexpected content types
        const text = await response.text();
        this._log('Received unexpected content type:', contentType);
        this._log('Response preview:', text.substring(0, 100) + '...');
        parsedResponse = { message: 'Received non-JSON response from server', content: text };
      }
      
      // Store in cache if cacheable, unless the cache was cleared after this request started
      if (useCache && cacheKey && cacheVersion === this.cacheVersion) {
        this._setCachedResponse(cacheKey, parsedResponse);
      }
      
      return parsedResponse;
    } catch (caught) {
      // A timeout is a DOMException, whose `message` is read-only: assigning
      // to it threw "Cannot set property message ... which has only a getter"
      // and hid the real cause. Wrap it in a new Error instead.
      let error = caught;
      if (caught.temporary || caught.status) {
        // already one of ours
      } else if (caught.name === 'AbortError') {
        error = temporaryError(TOO_SLOW, caught);
        error.name = 'AbortError';
      } else if (caught instanceof TypeError) {
        // Every browser words a failed fetch differently, but it is always a TypeError
        error = temporaryError(UNREACHABLE, caught);
      } else if (caught instanceof SyntaxError) {
        // A web page where JSON was expected
        error = temporaryError(OUR_SIDE, caught);
      }

      this._logError('[API Error]', error);
      throw error;
    } finally {
      clearTimeout(timeoutId);
      clearTimeout(slowTimer);
      if (countedSlow) this._countSlow(-1);
      this.pendingRequests.delete(requestId);
    }
  }

  /**
   * Attempt to refresh authentication token
   * @private
   */
  async _refreshAuth() {
    // Prevent multiple simultaneous refresh attempts
    if (!this.refreshPromise) {
      const refreshToken = localStorage.getItem(this.refreshTokenKey);
      
      if (!refreshToken) {
        return Promise.reject(new Error('No refresh token available'));
      }
      
      this.refreshPromise = this.request('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
        isRefreshRequest: true // Prevents infinite refresh loops
      })
      .then(data => {
        if (data.access_token) {
          localStorage.setItem(this.tokenKey, data.access_token);
          if (data.refresh_token) {
            localStorage.setItem(this.refreshTokenKey, data.refresh_token);
          }
          return data;
        }
        throw new Error('Invalid refresh response');
      })
      .finally(() => {
        this.refreshPromise = null;
      });
    }
    
    return this.refreshPromise;
  }

  /**
   * The Error for an answer that is not OK. What the API says about the visitor's
   * own input is shown; a crash or a proxy's error page is not.
   * @private
   */
  async _responseError(response) {
    const { status } = response;
    let data = null;
    try {
      data = JSON.parse(await response.text());
    } catch { /* not JSON: a proxy's error page */ }

    const error = new Error(this._errorMessage(response, data));
    error.status = status;
    error.data = data;
    error.temporary = status >= 500 || status === 429;
    return error;
  }

  /**
   * FastAPI puts the message in `detail` (a string, or a list of validation
   * errors); older code used `message`.
   * @private
   */
  _errorMessage({ status, headers }, data) {
    if (status === 429) {
      const minutes = Math.ceil(Number(headers.get('retry-after')) / 60);
      const wait = minutes > 0 ? `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}` : 'a while';
      return `That was too many tries. Wait ${wait} and try again.`;
    }
    if (status >= 500) return OUR_SIDE;
    const detail = data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
    return data?.message || "That didn't work. Try again in a moment.";
  }

  /**
   * Handle expired session by clearing tokens and redirecting
   * @private
   */
  _handleSessionExpiration() {
    const wasLoggedIn = this.isAuthenticated();
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    window.location.href = wasLoggedIn ? '/login?session=ended' : '/login'; // models/loginNotice.js explains it
  }

  /**
   * Cancel a pending request or all requests
   */
  cancelRequest(requestId) {
    if (requestId) {
      const controller = this.pendingRequests.get(requestId);
      if (controller) {
        controller.abort();
        this.pendingRequests.delete(requestId);
      }
    } else {
      // Cancel all pending requests
      this.pendingRequests.forEach(controller => controller.abort());
      this.pendingRequests.clear();
    }
  }

  /**
   * Logging utilities
   * @private
   */
  _log(...args) {
    // Development only (enableLogging is off in production builds), and the
    // callers never pass credentials, tokens or request bodies.
    if (this.enableLogging) {
      console.debug('[ApiClient]', ...args);
    }
  }

  _logError(...args) {
    console.error('[ApiClient]', ...args);
  }

  /**
   * REST API methods
   */
  get(url, useCache = true, options = {}) {
    return this.request(url, {
      ...options,
      method: 'GET',
      useCache
    });
  }

  post(url, data, options = {}) {
    return this.request(url, {
      ...options,
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  patch(url, data, options = {}) {
    return this.request(url, {
      ...options,
      method: 'PATCH',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  put(url, data, options = {}) {
    return this.request(url, {
      ...options,
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  delete(url, options = {}) {
    return this.request(url, {
      ...options,
      method: 'DELETE',
    });
  }

  /**
   * Authentication methods
   */
  login(credentials) {
    return this.post('/auth/login', credentials)
      .then(data => {
        if (data.access_token) {
          localStorage.setItem(this.tokenKey, data.access_token);
          if (data.refresh_token) {
            localStorage.setItem(this.refreshTokenKey, data.refresh_token);
          }
        }
        return data;
      });
  }

  register(userData) {
    return this.post('/auth/register', userData);
  }

  logout() {
    // Optionally notify the server
    const result = this.post('/auth/logout', {})
      .catch(err => {
        this._log('Logout error (continuing anyway):', err);
      })
      .finally(() => {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.refreshTokenKey);
        this.cancelRequest(); // Cancel all pending requests
        this.clearCache();    // Clear all cache on logout
      });
    
    return result;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!localStorage.getItem(this.tokenKey);
  }
}

// Create singleton instance
const apiClient = new ApiClient();
export default apiClient;