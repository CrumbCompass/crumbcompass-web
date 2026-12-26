import { useEffect, useRef, useSyncExternalStore } from 'react';
import apiClient from '../services/api';

const TEXT = 'Still working on it. After a quiet spell, the first visit can take up to a minute.';

// Shows while any request takes long. A popover, so an open dialog doesn't cover it;
// the live region beside it is always there, which screen readers need.
const SlowNotice = () => {
  const slow = useSyncExternalStore(apiClient.onSlowChange, apiClient.isSlow, () => false);
  const ref = useRef(null);

  useEffect(() => {
    ref.current.togglePopover?.(slow);
  }, [slow]);

  return (
    <>
      <p className="visually-hidden" role="status">{slow ? TEXT : ''}</p>
      <div ref={ref} popover="manual" className="slow-notice" aria-hidden="true">{TEXT}</div>
    </>
  );
};

export default SlowNotice;
