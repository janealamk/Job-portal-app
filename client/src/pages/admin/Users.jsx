import { useEffect, useState } from 'react';
import api from '../../api';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../utils';

export default function AdminUsers() {
  const { push } = useToast();
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');

  const load = () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (role) params.set('role', role);
    api.get(`/admin/users?${params}`).then((res) => setUsers(res.data.users));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = async (id) => {
    try {
      await api.patch(`/admin/users/${id}/toggle`);
      load();
    } catch (err) {
      push(errorMessage(err), 'error');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold">Users</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
        className="mt-4 flex flex-wrap gap-2"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name or email"
          className="rounded-xl border border-ink/10 bg-paper px-3 py-2"
        />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-xl border border-ink/10 bg-paper px-3 py-2">
          <option value="">All roles</option>
          <option value="seeker">Seeker</option>
          <option value="employer">Employer</option>
          <option value="admin">Admin</option>
        </select>
        <button className="rounded-xl bg-ink px-4 py-2 text-sm text-white">Search</button>
      </form>
      <div className="mt-4 overflow-hidden rounded-2xl bg-paper shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-mist">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t border-ink/5">
                <td className="px-4 py-3">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3">{u.isActive ? 'Active' : 'Deactivated'}</td>
                <td className="px-4 py-3">
                  {u.role !== 'admin' && (
                    <button onClick={() => toggle(u._id)} className="text-sm text-sage">
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
