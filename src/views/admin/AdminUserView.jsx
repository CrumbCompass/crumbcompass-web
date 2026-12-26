import Modal from '../../components/Modal';
import AdminSection from '../../components/admin/AdminSection';
import AdminUserList from '../../components/admin/AdminUserList';
import AdminUserModal from '../../components/admin/AdminUserModal';
import { useAdminUserViewModel } from '../../viewmodels/admin/useAdminUserViewModel';

const AdminUserView = () => {
  const vm = useAdminUserViewModel();
  return (
    <AdminSection title="Manage Users" action="Create New User" vm={vm} search="Search users by username">
      <AdminUserList users={vm.rows} onEdit={vm.openEdit} onDelete={vm.remove} />
      <Modal isOpen={vm.isModalOpen} onClose={vm.closeModal} title={vm.editing ? 'Edit User' : 'Create User'}>
        <AdminUserModal existingUser={vm.editing} onSave={vm.save} onCancel={vm.closeModal} />
      </Modal>
    </AdminSection>
  );
};

export default AdminUserView;
