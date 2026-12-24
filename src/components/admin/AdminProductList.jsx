import PropTypes from 'prop-types';
import AdminTable, { RowActions } from './AdminTable';

const AdminProductList = ({ products, onEdit, onDelete }) => (
  <AdminTable label="Products" columns={['Name', 'Bakery', 'Category', 'Subcategory', 'Picture', 'Actions']} empty="No products found.">
    {products.map((product) => (
      <tr key={product.id}>
        <th scope="row">{product.name}</th>
        <td>{product.bakery?.name ?? '-'}</td>
        <td>{product.category?.name ?? '-'}</td>
        <td>{product.subcategory?.name ?? '-'}</td>
        <td>{product.imageUrl ? 'Yes' : 'No'}</td>
        <td><RowActions name={product.name} onEdit={() => onEdit(product)} onDelete={() => onDelete(product)} /></td>
      </tr>
    ))}
  </AdminTable>
);

AdminProductList.propTypes = {
  products: PropTypes.array.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default AdminProductList;
