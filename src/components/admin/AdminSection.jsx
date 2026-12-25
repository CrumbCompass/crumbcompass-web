import PropTypes from 'prop-types';
import { Plus } from 'lucide-react';
import { AdminSearchInput } from '../SearchInput';

// Frame of every admin page: title, create button, search, and the loading and error states
const AdminSection = ({ title, action, vm, search = null, filters = null, children }) => (
  <section aria-labelledby="admin-title">
    <div className="admin-bar">
      <h2 id="admin-title">{title}</h2>
      <button type="button" className="btn btn-sm" disabled={vm.status !== 'ready'} onClick={() => vm.openCreate()}>
        <Plus size={18} aria-hidden="true" />{action}
      </button>
    </div>
    {(search || filters) && (
      <div className="admin-tools">
        {search && <AdminSearchInput label={search} value={vm.searchTerm} onChange={vm.setSearchTerm} />}
        {filters}
      </div>
    )}
    {vm.status === 'loading' && <p className="admin-note" role="status">Loading…</p>}
    {vm.status === 'error' && (
      <div className="error-message" role="alert">
        We couldn&apos;t load this list. <button type="button" className="btn-link" onClick={vm.retry}>Try again</button>
      </div>
    )}
    {vm.status === 'ready' && children}
  </section>
);

AdminSection.propTypes = {
  title: PropTypes.string.isRequired,
  action: PropTypes.string.isRequired,
  vm: PropTypes.object.isRequired,
  search: PropTypes.string,
  filters: PropTypes.node,
  children: PropTypes.node,
};

export default AdminSection;
