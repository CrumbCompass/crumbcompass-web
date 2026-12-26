import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import PasswordRules from "../PasswordRules";
import { PASSWORD_MIN_LENGTH, PASSWORD_PATTERN, PASSWORD_RULE_MESSAGE, passwordProblem } from "../../models/password";

// Limits match the backend: POST /users (AdminUserCreate) and PATCH /users/{id}.
const USERNAME_MAX = 24;

const emptyForm = (user) => ({
  username: user?.username || "",
  email: user?.email || "",
  password: "",
  profilePicture: user?.profilePicture || 1,
  isAdmin: user?.isAdmin || false,
});

/**
 * Create or edit a user (admin).
 *
 * Create sends POST /users {username, email, password, profilePicture, isAdmin}.
 * Edit sends PATCH /users/{id} {username, email, profilePicture}: the backend
 * doesn't let an admin change another user's password or admin flag there, so
 * those fields only show when creating.
 */
const UserForm = ({ existingUser = null, onSave, onCancel }) => {
  const isEditing = Boolean(existingUser?.id);
  const [formData, setFormData] = useState(() => emptyForm(existingUser));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setFormData(emptyForm(existingUser));
    setErrors({});
  }, [existingUser]);

  const validateForm = () => {
    const newErrors = {};
    const username = formData.username.trim();

    if (!username) {
      newErrors.username = "Username is required.";
    } else if (username.length > USERNAME_MAX) {
      newErrors.username = `Username must be at most ${USERNAME_MAX} characters.`;
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Enter an email address in the format you@example.com.";
    }

    if (!isEditing && passwordProblem(formData.password)) {
      newErrors.password = passwordProblem(formData.password);
    }

    setErrors(newErrors);
    return Object.keys(newErrors)[0];
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (errors[name] || errors.form) {
      setErrors((prev) => ({ ...prev, [name]: null, form: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const firstWrong = validateForm();
    if (firstWrong) {
      e.currentTarget.elements[firstWrong].focus();
      return;
    }

    const userData = {
      username: formData.username.trim(),
      email: formData.email.trim(),
      profilePicture: Number(formData.profilePicture) || 1,
    };
    if (!isEditing) {
      userData.password = formData.password;
      userData.isAdmin = formData.isAdmin;
    }

    setIsSubmitting(true);
    try {
      await onSave(userData);
    } catch (err) {
      // e.g. 409 "Username already taken" / "Email already registered" from the backend
      setErrors((prev) => ({ ...prev, form: err.message || "Failed to save user. Please try again." }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Lists a field's error in aria-describedby only while it is shown.
  const describedBy = (name, hintId) =>
    [hintId, errors[name] ? `${name}-error` : null].filter(Boolean).join(" ") || undefined;

  return (
    <form onSubmit={handleSubmit} className="form user-form" noValidate>
      <div className="form-group">
        <label htmlFor="username">Username: *</label>
        <span id="username-hint" className="help-text">At most {USERNAME_MAX} characters.</span>
        <input
          type="text"
          id="username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          className={errors.username ? "error" : ""}
          aria-invalid={Boolean(errors.username)}
          aria-describedby={describedBy("username", "username-hint")}
          maxLength={USERNAME_MAX}
          autoComplete="off"
          spellCheck="false"
          autoCapitalize="none"
          disabled={isSubmitting}
          required
        />
        {errors.username && <div id="username-error" className="error-text">{errors.username}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="email">Email: *</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className={errors.email ? "error" : ""}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={describedBy("email")}
          autoComplete="off"
          spellCheck="false"
          disabled={isSubmitting}
          required
        />
        {errors.email && <div id="email-error" className="error-text">{errors.email}</div>}
      </div>

      {!isEditing && (
        <div className="form-group">
          <label htmlFor="password">Password: *</label>
          <span id="password-hint" className="help-text">
            The user can log in with it right away and change it later. It needs:
          </span>
          <PasswordRules id="password-rules" className="help-text" />
          <input
            type="password"
            id="password"
            name="password"
            autoComplete="new-password"
            value={formData.password}
            onChange={handleChange}
            className={errors.password ? "error" : ""}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={describedBy("password", "password-hint password-rules")}
            minLength={PASSWORD_MIN_LENGTH}
            pattern={PASSWORD_PATTERN}
            title={PASSWORD_RULE_MESSAGE}
            disabled={isSubmitting}
            required
          />
          {errors.password && <div id="password-error" className="error-text">{errors.password}</div>}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="profilePicture">Profile Picture ID:</label>
        <input
          type="number"
          id="profilePicture"
          name="profilePicture"
          value={formData.profilePicture}
          onChange={handleChange}
          min="1"
          inputMode="numeric"
          autoComplete="off"
          disabled={isSubmitting}
        />
      </div>

      {!isEditing && (
        <div className="form-group">
          <label htmlFor="isAdmin" className="admin-check">
            <input
              type="checkbox"
              id="isAdmin"
              name="isAdmin"
              checked={formData.isAdmin}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            Administrator
          </label>
        </div>
      )}

      {errors.form && (
        <div className="error-message" role="alert">{errors.form}</div>
      )}

      <div className="form-actions">
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Create user"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

UserForm.propTypes = {
  existingUser: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    username: PropTypes.string,
    email: PropTypes.string,
    isAdmin: PropTypes.bool,
    profilePicture: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }),
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default UserForm;
