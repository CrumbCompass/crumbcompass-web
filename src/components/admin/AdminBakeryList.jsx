import PropTypes from 'prop-types';
import AdminTable, { RowActions } from './AdminTable';
import { httpUrl } from '../../seo/meta';

const AdminBakeryList = ({ bakeries, onEdit, onDelete }) => (
  <AdminTable label="Bakeries" columns={['ID', 'Bakery Name', 'Address', 'Zip Code', 'Website', 'Actions']} empty="No bakeries found.">
    {bakeries.map((bakery) => {
      const website = httpUrl(bakery.websiteUrl);
      return (
        <tr key={bakery.id}>
          <td>{bakery.id}</td>
          <th scope="row">{bakery.name}</th>
          <td>{bakery.streetName} {bakery.streetNumber}</td>
          <td>{bakery.zipCode}</td>
          <td>
            {website
              ? <a href={website} target="_blank" rel="noopener noreferrer">{bakery.websiteUrl.replace(/^https?:\/\//, '')}</a>
              : '-'}
          </td>
          <td><RowActions name={bakery.name} onEdit={() => onEdit(bakery)} onDelete={() => onDelete(bakery)} /></td>
        </tr>
      );
    })}
  </AdminTable>
);

AdminBakeryList.propTypes = {
  bakeries: PropTypes.array.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default AdminBakeryList;
