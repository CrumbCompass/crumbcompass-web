import AdminReviews from '../../components/admin/AdminReviews';
import { useAdminBakeryReviewViewModel } from '../../viewmodels/admin/useAdminBakeryReviewViewModel';

const AdminBakeryReviewView = () => <AdminReviews vm={useAdminBakeryReviewViewModel()} noun="Bakery" />;

export default AdminBakeryReviewView;
