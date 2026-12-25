import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useLocation, useNavigate } from 'react-router-dom';
import Modal from './Modal';
import ReviewForm from './ReviewForm';
import { useUser } from '../store/UserContext';
import { useReviewLogin } from '../viewmodels/useReviewForm';

const RATING_PAGES = ['/bakery-rating', '/product-rating']; // these read the state themselves
let resumedAt = null; // several of these dialogs are on a page; only one may resume a review

// Review dialog. Visitors who aren't logged in go to the login page; when they come
// back with `reviewIntent` in the router state, the dialog opens again.
const ReviewModal = ({ isOpen, onClose, initialReviewType = 'bakery', initialSelectedItem = null }) => {
  const { currentUser, isLoading } = useUser();
  const { key, pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const [resumedReview, setResumed] = useState(null);
  // The header's dialog stays mounted, so a resumed review counts only on its own page
  const resumed = resumedReview?.pathname === pathname ? resumedReview.review : null;

  useEffect(() => {
    if (!currentUser || !state?.reviewIntent || resumedAt === key || RATING_PAGES.includes(pathname)) return;
    resumedAt = key;
    setResumed({ pathname, review: { kind: state.reviewType === 'bakery' ? 'bakery' : 'product', itemId: state.itemId } });
    navigate(pathname + search, { replace: true, state: null }); // a reload must not open it again
  }, [currentUser, key, pathname, search, state, navigate]);

  const close = useCallback(() => {
    setResumed(null);
    onClose();
  }, [onClose]);

  const ready = useReviewLogin({
    wanted: isOpen,
    kind: initialReviewType,
    itemId: initialSelectedItem?.id,
    onLeave: onClose,
  });

  const review = resumed ?? { kind: initialReviewType, item: initialSelectedItem };
  // `key` below: going back to another bakery's page with the dialog open starts a new review,
  // instead of moving these words to that bakery
  const isChecking = isOpen && isLoading && !currentUser;

  return (
    <Modal isOpen={ready || isChecking || Boolean(resumed)} onClose={close} title={review.item ? 'Your score' : 'Rate a pastry or bakery'}>
      {isChecking ? <p role="status">Checking that you&apos;re logged in…</p> : <ReviewForm key={`${review.kind}-${review.item?.id ?? review.itemId}`} {...review} onDone={close} />}
    </Modal>
  );
};

ReviewModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  initialReviewType: PropTypes.oneOf(['bakery', 'product']),
  initialSelectedItem: PropTypes.object,
};

export default ReviewModal;
