import { PASSWORD_RULES } from '../models/password';

/**
 * The password rule as a list, shown above a new-password field (so autofill
 * popovers and mobile keyboards don't cover it). Link it from the input with
 * aria-describedby={id}.
 */
const PasswordRules = ({ id, className = 'field-hint' }) => (
  <ul id={id} className={`password-rules ${className}`}>
    {PASSWORD_RULES.map((rule) => <li key={rule}>{rule}</li>)}
  </ul>
);

export default PasswordRules;
