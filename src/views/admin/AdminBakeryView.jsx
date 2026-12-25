import Modal from '../../components/Modal';
import AdminSection from '../../components/admin/AdminSection';
import AdminBakeryList from '../../components/admin/AdminBakeryList';
import AdminBakeryModal from '../../components/admin/AdminBakeryModal';
import { useAdminBakeryViewModel } from '../../viewmodels/admin/useAdminBakeryViewModel';

const AdminBakeryView = () => {
  const vm = useAdminBakeryViewModel();
  return (
    <AdminSection title="Manage Bakeries" action="Create New Bakery" vm={vm} search="Search bakeries by name">
      <AdminBakeryList bakeries={vm.rows} onEdit={vm.openEdit} onDelete={vm.remove} />
      <Modal isOpen={vm.isModalOpen} onClose={vm.closeModal} title={vm.editing ? 'Edit Bakery' : 'Create Bakery'}>
        <AdminBakeryModal bakery={vm.editing} onSave={vm.save} onCancel={vm.closeModal} />
      </Modal>
    </AdminSection>
  );
};

export default AdminBakeryView;
