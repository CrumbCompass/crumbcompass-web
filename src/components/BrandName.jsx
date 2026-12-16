// The brand name in running text: CRUMB. COMPASS in letter-spaced capitals, with the
// period tight after the B, then a space (see .cc-name in core/base.css). Use this
// instead of typing the name, so it always follows the brand rule. Plain-text places
// (titles, meta) type "CRUMB. COMPASS"; CRUMB_COMPASS is only for places that allow no
// space or period, such as account names.
const BrandName = () => (
  <span className="cc-name">
    CRUM<span className="cc-name-b">B</span>. COMPASS
  </span>
);

export default BrandName;
