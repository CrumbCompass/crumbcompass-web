import PropTypes from 'prop-types';

// Table that scrolls inside its own box on narrow screens. `columns` are the header texts.
const AdminTable = ({ label, columns, empty, children }) =>
  children.length === 0 ? (
    <p className="admin-note">{empty}</p>
  ) : (
    <div className="admin-table-box" role="region" aria-label={label} tabIndex={0}>
      <table className="admin-table">
        <thead>
          <tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );

AdminTable.propTypes = {
  label: PropTypes.string.isRequired,
  columns: PropTypes.arrayOf(PropTypes.string).isRequired,
  empty: PropTypes.string.isRequired,
  children: PropTypes.arrayOf(PropTypes.node).isRequired,
};

// Edit and Delete at the end of a row. `name` tells screen readers which row.
export const RowActions = ({ name, edit = 'Edit', onEdit = null, onDelete, children = null }) => (
  <div className="admin-actions">
    {children}
    {onEdit && <button type="button" onClick={onEdit} aria-label={`${edit} ${name}`}>{edit}</button>}
    <button type="button" className="admin-delete" onClick={onDelete} aria-label={`Delete ${name}`}>Delete</button>
  </div>
);

RowActions.propTypes = {
  name: PropTypes.string.isRequired,
  edit: PropTypes.string,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func.isRequired,
  children: PropTypes.node,
};

export default AdminTable;
