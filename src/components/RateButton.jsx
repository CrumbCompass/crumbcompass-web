import { useState } from 'react';
import PropTypes from 'prop-types';
import ReviewModal from './ReviewModal';

// Opens the review dialog. ReviewModal sends visitors who aren't logged in to the login page.
const RateButton = ({ children = 'Rate a pastry', className = 'btn', type = 'product', item = null }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{children}</button>
      <ReviewModal isOpen={open} onClose={() => setOpen(false)} initialReviewType={type} initialSelectedItem={item} />
    </>
  );
};

RateButton.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  type: PropTypes.oneOf(['product', 'bakery']),
  item: PropTypes.object,
};

export default RateButton;
