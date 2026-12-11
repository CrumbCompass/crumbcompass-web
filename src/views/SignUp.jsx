import { useSignUpViewModel } from '../viewmodels/useSignUpViewModel';
import Button from '../components/Button';
import BrandName from '../components/BrandName';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const SignUp = () => {
  useDocumentMeta(staticPageMeta('/signup'));
  const {
    formData,
    isSubmitting,
    handleChange,
    handleSubmit,
    navigate
  } = useSignUpViewModel();
  
  return (
    <div className="container">
      <div className="card">
        <h1>Create Account</h1>
        <p>Join <BrandName /> to start reviewing bakeries and products</p>
        
                        <form onSubmit={handleSubmit} className="signup-form">
                        <div className="form-group">
                  <label htmlFor="username">Username:</label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      id="username"
                      name="username"
                      autoComplete="username"
                      autoCapitalize="none"
                      value={formData.username}
                      onChange={handleChange}
                      required
                      minLength={3}
                      maxLength={24}
                      disabled={isSubmitting}
                    />
                    <span className="char-counter">
                      {formData.username.length}/24
                    </span>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email:</label>
                  <div className="input-wrapper">
                    <input
                      type="email"
                      id="email"
                      name="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      maxLength={50}
                      disabled={isSubmitting}
                    />
                    <span className="char-counter">
                      {formData.email.length}/50
                    </span>
                  </div>
</div>
          
          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              name="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
              disabled={isSubmitting}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password:</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              minLength={8}
              disabled={isSubmitting}
            />
          </div>
          
          <div className="form-actions" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <Button 
              type="submit" 
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating Account...' : 'Sign Up'}
            </Button>
            
            <p className="login-link">
               <a href="/login" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>Already have an account? Log in</a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignUp;