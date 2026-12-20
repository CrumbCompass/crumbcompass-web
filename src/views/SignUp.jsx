import { useSignUpViewModel } from '../viewmodels/useSignUpViewModel';
import Button from '../components/Button';
import PasswordRules from '../components/PasswordRules';
import { PASSWORD_MIN_LENGTH, PASSWORD_PATTERN, PASSWORD_RULE_MESSAGE } from '../models/password';
import BrandName from '../components/BrandName';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const SignUp = () => {
  useDocumentMeta(staticPageMeta('/signup'));
  const {
    formData,
    isSubmitting,
    handleChange,
    passwordError,
    handlePasswordBlur,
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
            <PasswordRules id="password-rules" />
            <input
              type="password"
              id="password"
              name="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handlePasswordBlur}
              required
              minLength={PASSWORD_MIN_LENGTH}
              pattern={PASSWORD_PATTERN}
              title={PASSWORD_RULE_MESSAGE}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? 'password-rules password-error' : 'password-rules'}
              disabled={isSubmitting}
            />
            {passwordError && <div id="password-error" className="error-text">{passwordError}</div>}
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
              minLength={PASSWORD_MIN_LENGTH}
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