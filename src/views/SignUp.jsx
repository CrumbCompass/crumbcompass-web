import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthPage from '../components/AuthPage';
import PasswordField from '../components/PasswordField';
import { useSignUpViewModel } from '../viewmodels/useSignUpViewModel';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const SignUp = () => {
  useDocumentMeta(staticPageMeta('/signup'));
  const { formData, errors, isSubmitting, handleChange, handlePasswordBlur, handleSubmit, state } = useSignUpViewModel();
  const formRef = useRef(null);
  const [shaking, setShaking] = useState(false);

  const submit = async (event) => {
    const failed = await handleSubmit(event);
    if (!failed) return;
    setShaking(true);
    formRef.current?.elements[failed]?.focus();
  };

  return (
    <AuthPage title="Create an account" intro="Then you can score what you eat." art="snegle">
      <form
        ref={formRef}
        onSubmit={submit}
        className={shaking ? 'shake' : undefined}
        onAnimationEnd={(e) => e.target === e.currentTarget && setShaking(false)}
      >
        <div className="form-group">
          <label htmlFor="username">Username:</label>
          <input
            type="text"
            id="username"
            name="username"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            minLength={3}
            maxLength={24}
            value={formData.username}
            onChange={handleChange}
            aria-invalid={Boolean(errors.username)}
            aria-describedby={errors.username ? 'username-hint username-error' : 'username-hint'}
          />
          {errors.username && <p className="error-text" id="username-error" role="alert">{errors.username}</p>}
          <p className="form-hint" id="username-hint">3 to 24 characters. Everyone sees it next to your reviews.</p>
        </div>
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={50}
            value={formData.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && <p className="error-text" id="email-error" role="alert">{errors.email}</p>}
        </div>
        <PasswordField
          id="password"
          label="Password:"
          autoComplete="new-password"
          rules
          value={formData.password}
          onChange={handleChange}
          onBlur={handlePasswordBlur}
          error={errors.password}
        />
        <PasswordField
          id="confirmPassword"
          label="Confirm Password:"
          autoComplete="new-password"
          value={formData.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />
        {errors.form && <p className="auth-error" role="alert">{errors.form}</p>}
        <p className="auth-note">
          We store your username and email for your account. Read more in the <Link to="/privacy-policy">privacy policy</Link>.
        </p>
        <button type="submit" className="btn btn-lg auth-submit" aria-disabled={isSubmitting}>
          {isSubmitting ? 'Creating your account…' : 'Sign up'}
        </button>
      </form>
      <p className="auth-links">Already have an account? <Link to="/login" state={state}>Log in</Link></p>
    </AuthPage>
  );
};

export default SignUp;
