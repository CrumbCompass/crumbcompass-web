import { useState } from 'react';
import PropTypes from 'prop-types';
import PasswordRules from './PasswordRules';
import { PASSWORD_MIN_LENGTH, PASSWORD_PATTERN, PASSWORD_RULE_MESSAGE } from '../models/password';

// Password input with a show button. `rules` is for choosing a new password: it lists
// the rule and lets the browser check it.
const PasswordField = ({ id, label, error = null, rules = false, ...input }) => {
  const [shown, setShown] = useState(false);
  const describedBy = [rules && `${id}-rules`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      {rules && <PasswordRules id={`${id}-rules`} />}
      <div className="password-field">
        <input
          id={id}
          name={id}
          type={shown ? 'text' : 'password'}
          autoCapitalize="none"
          spellCheck={false}
          required
          {...(rules && { minLength: PASSWORD_MIN_LENGTH, pattern: PASSWORD_PATTERN, title: PASSWORD_RULE_MESSAGE })}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...input}
        />
        <button type="button" onClick={() => setShown(!shown)}>
          {shown ? 'Hide' : 'Show'}<span className="visually-hidden"> password</span>
        </button>
      </div>
      {error && <p className="error-text" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
};

PasswordField.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  error: PropTypes.string,
  rules: PropTypes.bool,
};

export default PasswordField;
