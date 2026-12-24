import PropTypes from 'prop-types';
import AdminTable, { RowActions } from './AdminTable';

const AdminUserList = ({ users, onEdit, onDelete }) => (
  <AdminTable label="Users" columns={['ID', 'Username', 'Email', 'Admin', 'Created', 'Actions']} empty="No users found.">
    {users.map((user) => (
      <tr key={user.id}>
        <td>{user.id}</td>
        <th scope="row">{user.username}</th>
        <td>{user.email}</td>
        <td>{user.isAdmin ? 'Yes' : 'No'}</td>
        <td>{user.created_at ? new Date(user.created_at).toLocaleDateString('en-GB') : '-'}</td>
        <td><RowActions name={user.username} onEdit={() => onEdit(user)} onDelete={() => onDelete(user)} /></td>
      </tr>
    ))}
  </AdminTable>
);

AdminUserList.propTypes = {
  users: PropTypes.array.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default AdminUserList;
