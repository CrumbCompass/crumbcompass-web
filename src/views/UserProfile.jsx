import { useEffect, useRef } from 'react';
import Modal from '../components/Modal';
import PageHead from '../components/PageHead';
import PasswordField from '../components/PasswordField';
import RateButton from '../components/RateButton';
import ReviewCard from '../components/ReviewCard';
import { useUserProfileViewModel } from '../viewmodels/useUserProfileViewModel';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const UserProfile = () => {
  useDocumentMeta(staticPageMeta('/profile'));
  const vm = useUserProfileViewModel();
  const { currentUser, status, reviews, stats, form, toDelete, closing } = vm;
  const listRef = useRef(null);
  const firstNew = useRef(null);

  // "Show more" can disappear, so focus moves to the first review it added
  useEffect(() => {
    const item = firstNew.current !== null && listRef.current?.children[firstNew.current];
    if (!item) return;
    firstNew.current = null;
    item.tabIndex = -1;
    item.focus({ preventScroll: true });
  }, [reviews]);

  const showMore = () => {
    firstNew.current = reviews.length;
    vm.showMore();
  };

  if (!currentUser) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <p role="status">Loading your profile…</p>
      </div>
    );
  }

  return (
    <>
      <PageHead title={currentUser.username}>
        <p className="profile-email">{currentUser.email}</p>
        {vm.memberSince && <p className="profile-since">Member since {vm.memberSince}</p>}
        <p role="status">{vm.pendingEmail && `Waiting for you to confirm ${vm.pendingEmail}: open the link we emailed there.`}</p>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={vm.openEdit}>Edit profile</button>
          <button type="button" className="btn btn-secondary" onClick={vm.handleLogout}>Log out</button>
        </div>
      </PageHead>

      <section className="wrap section--tight" aria-labelledby="own-reviews">
        <div className="profile-reviews-head">
          <h2 id="own-reviews">Your reviews</h2>
          {status === 'ready' && stats.totalReviews > 0 && (
            <p>
              {count(stats.bakeryReviews, 'bakery review', 'bakery reviews')} and {count(stats.productReviews, 'pastry review', 'pastry reviews')}.
              {' '}You score {stats.averageRating.toFixed(1)} on average.
            </p>
          )}
        </div>

        {status === 'loading' && (
          <div role="status">
            <span className="visually-hidden">Loading your reviews…</span>
            {[0, 1, 2].map((i) => <div key={i} className="skeleton profile-skeleton" />)}
          </div>
        )}

        {status === 'error' && (
          <div className="empty">
            <h3>We couldn&apos;t load your reviews</h3>
            <p>Check your connection and try again.</p>
            <button type="button" className="btn" onClick={vm.retry}>Try again</button>
          </div>
        )}

        {status === 'ready' && reviews.length === 0 && (
          <div className="empty">
            <h3>You haven&apos;t rated anything yet</h3>
            <p>Had something good lately? Give it a score from 1 to 10.</p>
            <RateButton type="bakery">Rate a bakery</RateButton>
          </div>
        )}

        {status === 'ready' && reviews.length > 0 && (
          <>
            <ul className="row-list" ref={listRef}>
              {reviews.map((review) => (
                <ReviewCard
                  key={`${review.type}-${review.id}`}
                  review={review}
                  path={vm.pathOf(review)}
                  date={vm.formatDate(review.date)}
                  onDelete={() => vm.askDelete(review)}
                />
              ))}
            </ul>
            {stats.totalReviews > reviews.length && (
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={showMore}>
                  Show more ({reviews.length} of {stats.totalReviews})
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <section className="wrap section--tight profile-data" aria-labelledby="own-data">
        <h2 id="own-data">Your data</h2>
        <p>Download a file with your profile and every review you wrote, or delete your account for good.</p>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={vm.downloadData} aria-disabled={vm.isDownloading}>
            {vm.isDownloading ? 'Getting your data…' : 'Download my data'}
          </button>
          <button type="button" className="btn btn-danger" onClick={vm.askDeleteAccount}>Delete my account</button>
        </div>
        {vm.downloadError && <p className="error-message profile-error" role="alert">{vm.downloadError}</p>}
      </section>

      <Modal isOpen={Boolean(form)} onClose={vm.closeEdit} title="Edit profile">
        {form && (
          <form onSubmit={vm.handleSave}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={form.username}
                onChange={vm.changeForm}
                required
                maxLength={24}
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={form.email}
                onChange={vm.changeForm}
                required
                maxLength={50}
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                aria-describedby="email-help"
              />
              <p id="email-help" className="form-hint">
                If you change it, we email a confirmation link to the new address. Your email changes once you open it.
              </p>
            </div>
            {vm.formError && <p className="error-message shake" role="alert">{vm.formError}</p>}
            <div className="form-actions">
              <button type="submit" className="btn" aria-disabled={vm.isSaving}>{vm.isSaving ? 'Saving…' : 'Save Changes'}</button>
              <button type="button" className="btn btn-secondary" onClick={vm.closeEdit}>Cancel</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal isOpen={Boolean(toDelete)} onClose={vm.cancelDelete} title="Delete this review?">
        {toDelete && (
          <>
            <p>Your score of {toDelete.rating} for {toDelete.itemName} goes away. You can&apos;t undo this.</p>
            {vm.deleteError && <p className="error-message profile-error" role="alert">{vm.deleteError}</p>}
            <div className="form-actions">
              <button type="button" className="btn btn-danger" onClick={vm.handleDelete} aria-disabled={vm.isDeleting}>
                {vm.isDeleting ? 'Deleting…' : 'Delete review'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={vm.cancelDelete}>Keep it</button>
            </div>
          </>
        )}
      </Modal>

      <Modal isOpen={Boolean(closing)} onClose={vm.keepAccount} title="Delete your account?">
        {closing && (
          <form onSubmit={vm.deleteAccount}>
            <p className="profile-delete-text">
              Your login, your profile and all your reviews are deleted, and their scores stop counting. You can&apos;t undo this.
            </p>
            {/* Tells a password manager which password to fill in */}
            <input type="text" name="username" autoComplete="username" value={currentUser.email} readOnly hidden />
            <PasswordField
              id="current-password"
              label="Your password"
              autoComplete="current-password"
              value={closing.password}
              onChange={vm.changePassword}
            />
            {closing.error && <p className="error-message" role="alert">{closing.error}</p>}
            <div className="form-actions">
              <button type="submit" className="btn btn-danger" aria-disabled={closing.isBusy}>
                {closing.isBusy ? 'Deleting…' : 'Delete my account'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={vm.keepAccount}>Keep my account</button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
};

export default UserProfile;
