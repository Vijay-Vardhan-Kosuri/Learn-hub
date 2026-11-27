import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';
import { RoleName } from '../../types';

interface AdminUserRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: RoleName;
  isActive: boolean;
  isSuspended: boolean;
  createdAt: string;
}

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<RoleName>('STUDENT');

  const loadUsers = () => {
    setLoading(true);
    api
      .get('/admin/users', { params: { search, role: roleFilter } })
      .then((res) => setUsers(res.data.data.users))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', { email, password, firstName, lastName, role });
      toast.success('User account created!');
      setShowCreate(false);
      setEmail('');
      setPassword('');
      setFirstName('');
      setLastName('');
      loadUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleUpdateUser = async (id: string, patch: Partial<AdminUserRow>) => {
    try {
      await api.patch(`/admin/users/${id}`, patch);
      toast.success('User updated.');
      loadUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm('Permanently delete this user account?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted.');
      loadUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="User Management"
      subtitle="Create accounts, assign roles, and control account activation."
      links={ADMIN_SIDEBAR_LINKS}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
              placeholder="Search name or email..."
              className="rounded-xl border border-slate-800 bg-[#0F172A] py-2 pl-9 pr-3 text-xs text-white focus:border-lime-400 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={loadUsers}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
          >
            Search
          </button>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#0F172A] px-3 py-2 text-xs text-white"
          >
            <option value="">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="INSTRUCTOR">Instructor</option>
            <option value="STUDENT">Student</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((s) => !s)}
          className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
        >
          <Plus className="h-4 w-4" />
          Create User
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreateUser}
          className="mb-6 grid gap-3 rounded-2xl border border-slate-800 bg-[#0F172A] p-5 sm:grid-cols-5"
        >
          <input
            type="text"
            required
            placeholder="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            required
            placeholder="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (min 8)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
          />
          <div className="flex gap-2">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as RoleName)}
              className="flex-1 rounded-xl border border-slate-800 bg-[#070B14] px-2 py-2 text-xs text-white"
            >
              <option value="STUDENT">STUDENT</option>
              <option value="INSTRUCTOR">INSTRUCTOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <button
              type="submit"
              className="rounded-xl bg-lime-400 px-3 py-2 text-xs font-extrabold text-slate-950"
            >
              Save
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/60 text-slate-400">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Account Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                    Loading users...
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-white">
                        {u.firstName} {u.lastName}
                      </p>
                      <p className="text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          handleUpdateUser(u.id, { role: e.target.value as RoleName })
                        }
                        className="rounded-lg border border-slate-700 bg-[#070B14] px-2.5 py-1 text-xs font-bold text-lime-300"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="INSTRUCTOR">INSTRUCTOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateUser(u.id, { isActive: !u.isActive })}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          u.isActive && !u.isSuspended
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u.id)}
                        className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                        title="Delete user"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
