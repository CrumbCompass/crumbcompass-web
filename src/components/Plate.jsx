import { useId } from 'react';
import PropTypes from 'prop-types';
import { PASTRY_ART } from './pastryPhotos';

// The brand's plate: a porcelain rim that is also a compass rose. The rim can
// carry a line of text (who bakes it, the score); it is decoration, so the same
// facts must also be in the page as real text. `priority` is for the one big plate of a page.
const TICKS = Array.from({ length: 72 }, (_, i) => i);
const RIM_LENGTH = 1985;
const STAR = 'M400 250Q412 388 550 400Q412 412 400 550Q388 412 250 400Q388 388 400 250Z';

const Plate = ({ art = null, rim = '', className = '', priority = true }) => {
  const rimId = useId();
  const unit = rim ? `${rim}  ✦  ` : '';
  // about 19 units per character at this size; repeat until the rim is full
  const times = rim ? Math.max(1, Math.round(RIM_LENGTH / (unit.length * 19))) : 0;

  return (
    <div className={`plate ${className}`} key={`${art}${rim}`}>
      <svg viewBox="0 0 800 800" aria-hidden="true" focusable="false">
        <circle cx="400" cy="400" r="392" fill="#fff" />
        <g stroke="var(--brand-cobalt)" strokeLinecap="round">
          {TICKS.map((i) => (
            <path key={i} transform={`rotate(${i * 5} 400 400)`} d={i % 2 ? 'M400 17V34' : 'M400 12V44'} strokeWidth={i % 2 ? 2.4 : 5} />
          ))}
        </g>
        <circle cx="400" cy="400" r="268" fill="#F6F9FF" stroke="var(--brand-cobalt)" strokeWidth="5" />
        <circle cx="400" cy="400" r="255" fill="none" stroke="var(--brand-cobalt)" strokeWidth="1.6" />
        {times > 0 && (
          <>
            <path id={rimId} d="M400 82a318 318 0 1 1-.1 0" fill="none" />
            <text fill="var(--brand-cobalt)" fontSize="37">
              <textPath href={`#${rimId}`} textLength={RIM_LENGTH}>{unit.repeat(times)}</textPath>
            </text>
          </>
        )}
        {!PASTRY_ART[art] && <path d={STAR} fill="var(--brand-custard)" />}
      </svg>
      {PASTRY_ART[art] && <img src={PASTRY_ART[art]} alt="" width={480} height={480} {...(priority ? { fetchPriority: 'high' } : { loading: 'lazy' })} />}
    </div>
  );
};

Plate.propTypes = { art: PropTypes.string, rim: PropTypes.string, className: PropTypes.string, priority: PropTypes.bool };

export default Plate;
