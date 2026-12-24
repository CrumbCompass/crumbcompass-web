import PropTypes from 'prop-types';
import Modal from '../Modal';
import AdminReviewList from './AdminReviewList';
import AdminReviewModal from './AdminReviewModal';
import AdminSection from './AdminSection';

// The same page for bakery reviews and product reviews
const AdminReviews = ({ vm, noun }) => (
  <AdminSection
    title={`Manage ${noun} Reviews`}
    action="Add New Review"
    vm={vm}
    search="Search reviews by content"
    filters={(
      <fieldset className="admin-status-filter">
        <legend className="visually-hidden">Show</legend>
        {[['all', 'All reviews'], ['pending', `Held by AI moderation (${vm.pendingCount})`]].map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="review-status-filter"
              value={value}
              checked={vm.statusFilter === value}
              onChange={() => vm.setStatusFilter(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
    )}
  >
    <AdminReviewList kind={vm.kind} noun={noun} reviews={vm.rows} items={vm.items} onEdit={vm.openEdit} onDelete={vm.remove} onModerate={vm.moderate} />
    {vm.hasMore && (
      <button type="button" className="btn btn-secondary admin-more" onClick={vm.showMore}>Load More Reviews</button>
    )}
    <Modal isOpen={vm.isModalOpen} onClose={vm.closeModal} title={`${vm.editing ? 'Edit' : 'Create'} ${noun} Review`}>
      <AdminReviewModal kind={vm.kind} noun={noun} review={vm.editing} items={vm.items} onSave={vm.save} onCancel={vm.closeModal} />
    </Modal>
  </AdminSection>
);

AdminReviews.propTypes = {
  vm: PropTypes.object.isRequired,
  noun: PropTypes.oneOf(['Bakery', 'Product']).isRequired,
};

export default AdminReviews;
