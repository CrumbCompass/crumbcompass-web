import AdminReviews from '../../components/admin/AdminReviews';
import { useAdminProductReviewViewModel } from '../../viewmodels/admin/useAdminProductReviewViewModel';

const AdminProductReviewView = () => <AdminReviews vm={useAdminProductReviewViewModel()} noun="Product" />;

export default AdminProductReviewView;
