import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldAlert, ShieldCheck, Trash2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/students', {
        params: { search, status },
      });
      setStudents(data.students || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 250);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  const handleToggleStatus = async (student) => {
    const nextStatus = student.status === 'active' ? 'suspended' : 'active';
    try {
      const { data } = await api.put(`/admin/students/${student._id}/status`, {
        status: nextStatus,
      });
      toast.success(data.message);
      setStudents((prev) =>
        prev.map((s) => (s._id === student._id ? { ...s, status: nextStatus } : s))
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (studentId) => {
    if (!window.confirm('Permanently delete this student account and all their data?')) return;
    try {
      const { data } = await api.delete(`/admin/students/${studentId}`);
      toast.success(data.message);
      setStudents((prev) => prev.filter((s) => s._id !== studentId));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900">Manage Students</h2>
        <p className="text-sm text-slate-500">
          Search student accounts, inspect profiles, suspend/activate access, or remove inappropriate users.
        </p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-soft flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, college, or department..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="All">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading students..." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Academic Info</th>
                  <th className="py-3.5 px-4">Stats</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Joined</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((st) => (
                  <tr key={st._id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={st.profileImage} name={st.fullName} size="sm" />
                        <div>
                          <p className="font-semibold text-slate-900">{st.fullName}</p>
                          <p className="text-xs text-slate-500">{st.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{st.college}</p>
                      <p>
                        {st.department} • {st.academicYear}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <p>{st.completedExchanges || 0} exchanges</p>
                      <p>{st.averageRating > 0 ? `${st.averageRating} ★` : 'No rating'}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={st.status} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">{formatDate(st.createdAt)}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/students/${st._id}`}
                          target="_blank"
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                          title="View Public Profile"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(st)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                            st.status === 'active'
                              ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {st.status === 'active' ? (
                            <>
                              <ShieldAlert className="h-3.5 w-3.5" /> Suspend
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" /> Activate
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(st._id)}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                          title="Delete Account"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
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

export default AdminStudents;
