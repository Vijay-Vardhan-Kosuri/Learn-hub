import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';

interface SettingItem {
  id: string;
  key: string;
  value: string;
  description?: string | null;
}

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/admin/settings')
      .then((res) => setSettings(res.data.data.settings))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', {
        settings: settings.map((s) => ({
          key: s.key,
          value: s.value,
          description: s.description || undefined,
        })),
      });
      toast.success('Platform settings saved!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Platform Settings"
      subtitle="Configure global LearnHub governance and registration policies."
      links={ADMIN_SIDEBAR_LINKS}
    >
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : (
        <form
          onSubmit={handleSave}
          className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-slate-800 bg-[#0F172A] p-6"
        >
          {settings.map((setting, idx) => (
            <div
              key={setting.key}
              className="rounded-xl border border-slate-800 bg-[#070B14] p-4"
            >
              <label className="block font-mono text-xs font-bold text-lime-400">
                {setting.key}
              </label>
              {setting.description && (
                <p className="mt-1 text-xs text-slate-400">{setting.description}</p>
              )}
              <input
                type="text"
                value={setting.value}
                onChange={(e) =>
                  setSettings((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item)),
                  )
                }
                className="mt-2.5 w-full rounded-lg border border-slate-800 bg-[#0F172A] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-6 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Platform Settings'}
          </button>
        </form>
      )}
    </DashboardLayout>
  );
}
