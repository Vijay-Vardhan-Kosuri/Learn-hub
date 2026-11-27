import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';

interface AdminCategoryRow {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon: string;
  _count?: { courses: number };
}

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('BookOpen');

  const loadCategories = () => {
    api.get('/admin/categories').then((res) => setCategories(res.data.data.categories));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', { name, description, icon });
      toast.success('Category created!');
      setName('');
      setDescription('');
      loadCategories();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/admin/categories/${id}`);
      toast.success('Category deleted.');
      loadCategories();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="Category Management"
      subtitle="Organize LearnHub's course taxonomy."
      links={ADMIN_SIDEBAR_LINKS}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between rounded-2xl border border-slate-800 bg-[#0F172A] p-4"
            >
              <div>
                <h3 className="text-sm font-bold text-white">{cat.name}</h3>
                <p className="text-xs text-slate-400">{cat.description}</p>
                <p className="mt-1 text-[11px] font-semibold text-lime-400">
                  {cat._count?.courses ?? 0} course(s) • Icon: {cat.icon}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(cat.id)}
                className="rounded-lg p-2 text-rose-400 hover:bg-rose-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCreate}
          className="h-fit space-y-4 rounded-2xl border border-slate-800 bg-[#0F172A] p-6 lg:col-span-5"
        >
          <h2 className="text-base font-bold text-white">Add Category</h2>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. DevSecOps"
              className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Icon Name</label>
            <select
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
            >
              <option value="Globe">Globe</option>
              <option value="Cloud">Cloud</option>
              <option value="ShieldCheck">ShieldCheck</option>
              <option value="Cpu">Cpu</option>
              <option value="Code2">Code2</option>
              <option value="BarChart3">BarChart3</option>
              <option value="BookOpen">BookOpen</option>
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 py-2.5 text-xs font-extrabold text-slate-950"
          >
            <Plus className="h-4 w-4" />
            Create Category
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
