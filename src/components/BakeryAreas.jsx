import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Links to the /bakeries-in/ pages of the neighbourhoods that have a bakery.
const BakeryAreas = ({ title, areas }) =>
  areas.length > 0 && (
    <nav className="bakery-areas" aria-labelledby="bakery-areas">
      <h2 id="bakery-areas">{title}</h2>
      <ul>
        {areas.map((area) => (
          <li key={area.slug}>
            <Link to={area.path}>{area.name}</Link>
            <span>{area.count} {area.count === 1 ? 'bakery' : 'bakeries'}</span>
          </li>
        ))}
      </ul>
    </nav>
  );

BakeryAreas.propTypes = {
  title: PropTypes.string.isRequired,
  areas: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default BakeryAreas;
