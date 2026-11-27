import { useState } from 'react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { STUDENT_SIDEBAR_LINKS } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import { api, getApiErrorMessage } from '../../services/api';

export function StudentProfilePage() {
  const { user, refreshUser } = useAuth();
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [headline, setHeadline] = useState(user?.headline || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/auth/profile', { firstName, lastName, headline, bio });
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPwd(true);
    try {
      await api.patch('/auth/change-password', { currentPassword, newPassword });
      toast.success('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <DashboardLayout
      title="Profile Settings"
      subtitle="Manage your student identity and security."
      links={STUDENT_SIDEBAR_LINKS}
    >
      <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-2xl border border-slate-800 bg-[#0F172A] p-6"
        >
          <h2 className="text-base font-bold text-white">Personal Information</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">First Name</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Last Name</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Headline</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Cloud & Full-Stack Student"
              className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Bio</label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-lime-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <form
          onSubmit={handlePasswordChange}
          className="space-y-4 rounded-2xl border border-slate-800 bg-[#0F172A] p-6 h-fit"
        >
          <h2 className="text-base font-bold text-white">Change Password</h2>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={changingPwd}
            className="rounded-xl border border-lime-400/40 bg-lime-400/15 px-5 py-2.5 text-xs font-bold text-lime-300 hover:bg-lime-400 hover:text-slate-950"
          >
            {changingPwd ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
