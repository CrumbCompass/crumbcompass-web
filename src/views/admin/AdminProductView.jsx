import Modal from '../../components/Modal';
import AdminSection from '../../components/admin/AdminSection';
import AdminProductList from '../../components/admin/AdminProductList';
import AdminProductModal from '../../components/admin/AdminProductModal';
import { useAdminProductViewModel } from '../../viewmodels/admin/useAdminProductViewModel';

const AdminProductView = () => {
  const vm = useAdminProductViewModel();
  return (
    <AdminSection title="Manage Products" action="Create New Product" vm={vm} search="Search products by name">
      <AdminProductList products={vm.rows} onEdit={vm.openEdit} onDelete={vm.remove} />
      <Modal isOpen={vm.isModalOpen} onClose={vm.closeModal} title={vm.editing ? 'Edit Product' : 'Create Product'}>
        <AdminProductModal product={vm.editing} bakeries={vm.data.bakeries} categories={vm.data.categories} onSave={vm.save} onCancel={vm.closeModal} />
      </Modal>
    </AdminSection>
  );
};

export default AdminProductView;
