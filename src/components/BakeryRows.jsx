import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { addressOf, areaOf, reviewText } from '../models/catalogue';
import { bakeryPath, ratingOf } from '../seo/meta';
import Score from './Score';

// Ruled list of bakeries: score, name, address and the best rated pastry there. Sorted by price
// (or another part), the big number is that score. Without a single score there is no score
// column: the page says once that nothing is rated yet.
const BakeryRows = ({ bakeries, as: Name = 'h2' }) => {
  const isRated = bakeries.some((bakery) => bakery.part?.value ?? ratingOf(bakery).value);
  return (
    <ol className="row-list bakery-rows">
      {bakeries.map((bakery) => {
        const { value, count } = ratingOf(bakery);
        const facts = [bakery.part && `Score for ${bakery.part.name.toLowerCase()}${value ? `, ${value.toFixed(1)} overall` : ''}`, bakery.best && `Best rated: ${bakery.best.name.toLowerCase()}`, count > 0 && reviewText(count)].filter(Boolean);
        return (
          <li key={bakery.id}>
            <Link className={`row ${isRated ? '' : 'row--bare'}`} to={bakeryPath(bakery.name)}>
              {isRated && <Score value={bakery.part?.value ?? value} />}
              <div>
                <Name>{bakery.name}</Name>
                <p>{[addressOf(bakery), areaOf(bakery)].filter(Boolean).join(', ')}</p>
                {facts.length > 0 && <p>{facts.join('. ')}</p>}
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
};

BakeryRows.propTypes = { bakeries: PropTypes.arrayOf(PropTypes.object).isRequired, as: PropTypes.oneOf(['h2', 'h3']) };

// Same height as the rows, so the page doesn't jump when they arrive
export const BakeryRowsLoading = ({ rows = 5 }) => (
  <div className="bakery-rows-loading">
    <p className="visually-hidden" role="status">Loading</p>
    {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton" aria-hidden="true" />)}
  </div>
);

BakeryRowsLoading.propTypes = { rows: PropTypes.number };

export default BakeryRows;
