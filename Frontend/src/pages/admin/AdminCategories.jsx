import { useEffect, useState } from 'react';
import { Plus, Trash2, Tags } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '', icon: 'Sparkles' });
  const [creating, setCreating] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/skills/categories');
      setCategories(data.categories || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setCreating(true);
    try {
      const { data } = await api.post('/admin/categories', form);
      toast.success(data.message);
      setForm({ name: '', description: '', icon: 'Sparkles' });
      await fetchCategories();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      const { data } = await api.delete(`/admin/categories/${id}`);
      toast.success(data.message);
      setCategories((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900">Skill Categories</h2>
        <p className="text-sm text-slate-500">
          Add or remove official skill categories shown in Explore Skills and skill forms.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Music & Audio"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
          <input
            type="text"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Brief summary of topics in this category"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={creating}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60 transition"
          >
            <Plus className="h-4 w-4" />
            {creating ? 'Adding...' : 'Add Category'}
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Tags className="h-4 w-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                </div>
                <p className="text-xs text-slate-500">{cat.description || 'No description'}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(cat._id)}
                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition shrink-0"
                title="Delete category"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
