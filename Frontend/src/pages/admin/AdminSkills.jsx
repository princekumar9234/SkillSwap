import { useCallback, useEffect, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { DEFAULT_CATEGORIES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

const AdminSkills = () => {
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/skills/categories')
      .then(({ data }) => {
        if (data.categories?.length) setCategories(data.categories.map((c) => c.name));
      })
      .catch(() => {});
  }, []);

  const fetchSkills = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/skills', {
        params: { search, category },
      });
      setSkills(data.skills || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const timer = setTimeout(fetchSkills, 250);
    return () => clearTimeout(timer);
  }, [fetchSkills]);

  const handleDeleteSkill = async (skillId) => {
    if (!window.confirm('Remove this skill listing?')) return;
    try {
      const { data } = await api.delete(`/admin/skills/${skillId}`);
      toast.success(data.message);
      setSkills((prev) => prev.filter((s) => s._id !== skillId));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900">Manage Skills</h2>
        <p className="text-sm text-slate-500">
          Review all student-published skills and remove inappropriate listings.
        </p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-soft flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills by name or description..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white"
        >
          <option value="All">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading listed skills..." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Skill</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Mentor</th>
                  <th className="py-3.5 px-4">Level / Mode</th>
                  <th className="py-3.5 px-4">Created</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {skills.map((skill) => (
                  <tr key={skill._id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900">{skill.name}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">{skill.description}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant="indigo">{skill.category}</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <p className="font-semibold text-slate-800">{skill.user?.fullName}</p>
                      <p className="text-slate-500">{skill.user?.college}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {skill.experienceLevel} • {skill.teachingMode}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {formatDate(skill.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill._id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSkills;
