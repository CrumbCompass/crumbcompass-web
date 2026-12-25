import { useEffect, useId, useRef } from 'react';
import PropTypes from 'prop-types';
import { Search } from 'lucide-react';
import PastryArt from './PastryArt';
import RatingComponent from './RatingComponent';
import { useReviewForm } from '../viewmodels/useReviewForm';
import { areaOf } from '../models/catalogue';
import { COMMENT_MAX, COMMENT_REQUIRED, SUB_SCORES } from '../models/reviewForm';

const KINDS = [['product', 'A pastry'], ['bakery', 'A bakery']];
const placeOf = (kind, item) => (kind === 'bakery' ? item.zipCode && areaOf(item) : item.bakery?.name);

const Picker = ({ form }) => {
  const id = useId();
  const { kind, query, found, status } = form;
  const typed = query.trim();
  const nothing = status === 'ready' && found.length === 0;
  const pickFirst = (event) => {
    event.preventDefault();
    if (typed && found.length) form.pick(found[0]);
  };

  return (
    <div data-direction={form.hasChanged ? 'back' : undefined}>
      <div className="chips" role="group" aria-label="What do you want to rate?">
        {KINDS.map(([key, label]) => (
          <button key={key} type="button" className="chip" aria-pressed={kind === key} onClick={() => form.changeKind(key)}>{label}</button>
        ))}
      </div>

      {!form.isEmpty && (
        <>
          <label htmlFor={id} className="review-find">{kind === 'bakery' ? 'Which bakery?' : 'Which pastry?'}</label>
          <form role="search" className="search-field" onSubmit={pickFirst}>
            <Search size={22} aria-hidden="true" />
            <input
              id={id}
              type="search"
              value={query}
              onChange={(e) => form.setQuery(e.target.value)}
              autoFocus={form.hasChanged}
              autoComplete="off"
              enterKeyHint="search"
            />
          </form>
        </>
      )}

      <p className="visually-hidden" role="status">
        {typed && status === 'ready' ? `${found.length} results` : ''}
      </p>
      {status === 'loading' && <p className="search-note">Getting the list…</p>}
      {status === 'error' && (
        <p className="search-note">
          We couldn&apos;t reach the list. <button type="button" className="btn-link" onClick={form.retry}>Try again</button>
        </p>
      )}
      {nothing && (
        <div className="review-nothing">
          <p>{typed ? `No results found for "${typed}".` : 'Nothing is listed here yet.'}</p>
          {kind === 'product' && (
            <button type="button" className="btn btn-secondary" onClick={() => form.changeKind('bakery')}>Rate the bakery instead</button>
          )}
        </div>
      )}
      {found.length > 0 && (
        <ul className="pick-list">
          {found.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => form.pick(item)}>
                {kind === 'product' && <PastryArt art={item.art} size={44} />}
                <span className="found-name"><strong>{item.name}</strong><small>{placeOf(kind, item)}</small></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

Picker.propTypes = { form: PropTypes.object.isRequired };

// Pick something, score it, say a line about it. Used in the dialog and on the two rating pages.
const ReviewForm = ({ kind: initialKind = 'product', item: initialItem = null, itemId = null, onDone = null }) => {
  const id = useId();
  const form = useReviewForm({ initialKind, initialItem, initialItemId: itemId });
  const formRef = useRef(null);
  const postedRef = useRef(null);
  const { kind, item, errors, comment, posted, hasChanged } = form;

  useEffect(() => {
    if (posted) postedRef.current?.focus();
  }, [posted]);

  // After a pick the list is gone: move on to the score
  useEffect(() => {
    if (hasChanged && item) formRef.current?.querySelector('input[type="radio"]')?.focus();
  }, [hasChanged, item]);

  if (posted) {
    return (
      <div className="review-posted" ref={postedRef} tabIndex={-1} role="status">
        <svg className="review-check" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><path d="M10 25l10 10 18-21" pathLength="1" /></svg>
        <p className="score score--lg">{posted.score}</p>
        <h3>{posted.item.name}</h3>
        <p>{posted.message}</p>
        <div className="form-actions">
          {onDone && <button type="button" className="btn" onClick={onDone}>Done</button>}
          <button type="button" className="btn btn-secondary" onClick={form.startOver}>Rate something else</button>
        </div>
      </div>
    );
  }

  if (!item) return <Picker form={form} />;

  const shakeOn = (field) => ({
    'data-field': field,
    className: `form-group ${form.shaking === field ? 'shake' : ''}`,
    onAnimationEnd: (e) => e.target === e.currentTarget && form.stopShaking(),
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const failed = await form.submit();
    formRef.current?.querySelector(`[data-field="${failed}"] :is(input, textarea, button)`)?.focus();
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate data-direction={hasChanged ? 'forward' : undefined}>
      {/* Locked while posting: a change now would not be in the review that is on its way */}
      <fieldset className="review-fields" disabled={form.isSubmitting}>
        <div className="review-chosen">
          {kind === 'product' && <PastryArt art={item.art} size={52} />}
          <p className="found-name"><strong>{item.name}</strong><small>{placeOf(kind, item)}</small></p>
          <button type="button" className="btn-link" onClick={form.unpick}>Change</button>
        </div>

        <div {...shakeOn('score')}>
          <RatingComponent value={form.score} onChange={form.setScore} error={errors.score} />
        </div>

        <div {...shakeOn('comment')}>
          <label htmlFor={`${id}-comment`}>What was it like?</label>
          <textarea
            id={`${id}-comment`}
            rows={3}
            maxLength={COMMENT_MAX}
            required={COMMENT_REQUIRED}
            value={comment}
            onChange={(e) => form.setComment(e.target.value)}
            aria-invalid={Boolean(errors.comment)}
            aria-describedby={`${id}-hint${errors.comment ? ` ${id}-error` : ''}`}
          />
          {errors.comment && <p className="error-text" id={`${id}-error`} role="alert">{errors.comment}</p>}
          <p className="form-hint" id={`${id}-hint`}>
            {COMMENT_REQUIRED ? 'One line is enough.' : 'Optional.'}
            {comment.length > COMMENT_MAX - 100 && ` ${COMMENT_MAX - comment.length} characters left.`}
          </p>
        </div>

        <details className="review-more">
          <summary>Add more scores (optional)</summary>
          <div className="review-more-grid">
            {SUB_SCORES[kind].map(([field, label]) => (
              <div key={field}>
                <label htmlFor={`${id}-${field}`}>{label}</label>
                <select
                  id={`${id}-${field}`}
                  value={form.subScores[field] ?? ''}
                  onChange={(e) => form.setSubScore(field, Number(e.target.value) || null)}
                >
                  <option value="">No score</option>
                  {Array.from({ length: 10 }, (_, i) => 10 - i).map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            ))}
          </div>
        </details>
      </fieldset>

      <div {...shakeOn('form')}>
        {errors.form && <p className="error-message" role="alert">{errors.form}</p>}
        <button type="submit" className="btn btn-lg review-post" aria-disabled={form.isSubmitting}>
          {form.isSubmitting ? 'Posting…' : 'Post my score'}
        </button>
        <p className="form-hint">Your username, score and text are public.</p>
      </div>
    </form>
  );
};

ReviewForm.propTypes = {
  kind: PropTypes.oneOf(['product', 'bakery']),
  item: PropTypes.object,
  itemId: PropTypes.number,
  onDone: PropTypes.func,
};

export default ReviewForm;
