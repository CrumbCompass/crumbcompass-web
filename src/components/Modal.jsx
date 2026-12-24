import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';

// Modal built on the native <dialog> element, opened with showModal().
// The browser provides what used to be hand-written here: focus moves into the
// dialog and returns to the opener on close, Tab stays inside, the page behind
// is inert, and Esc closes it (the "cancel" event, routed to onClose so React
// state stays the source of truth). Page scroll is locked in modal.css.
const Modal = ({ isOpen, onClose, title, children }) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const handleCancel = (e) => {
    e.preventDefault();
    onClose();
  };

  // The dialog box has no padding, so a click whose target is the <dialog>
  // itself landed on the backdrop.
  const handleClick = (e) => {
    if (e.target === dialogRef.current) onClose();
  };

  // Rendered on <body> so the colours of the opener's section don't leak in
  return createPortal(
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby={title ? titleId : undefined}
      onCancel={handleCancel}
      onClick={handleClick}
    >
      {isOpen && (
        <div className="modal-content">
          <div className="modal-header">
            {title && <h2 id={titleId} className="modal-title">{title}</h2>}
            <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
              <X size={24} aria-hidden="true" />
            </button>
          </div>
          <div className="modal-body">{children}</div>
        </div>
      )}
    </dialog>,
    document.body
  );
};

Modal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
  children: PropTypes.node.isRequired,
};

export default Modal;
