import { useEffect, useState } from 'react';
import { Users, UserCheck, Sparkles, Send, Award, Clock, Star } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import { formatDate } from '../../utils/formatters';

const PIE_COLORS = ['#4f46e5', '#7c3aed', '#10b981', '#f59e0b', '#ef4444'];

const AdminOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading platform analytics..." />;

  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const recentStudents = data?.recentStudents || [];

  const cards = [
    { label: 'Total Students', value: stats.totalStudents ?? 0, icon: Users, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Active Students', value: stats.activeStudents ?? 0, icon: UserCheck, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Listed Skills', value: stats.totalSkills ?? 0, icon: Sparkles, color: 'bg-purple-50 text-purple-600' },
    { label: 'Total Requests', value: stats.totalRequests ?? 0, icon: Send, color: 'bg-blue-50 text-blue-600' },
    { label: 'Completed Exchanges', value: stats.completedExchanges ?? 0, icon: Award, color: 'bg-teal-50 text-teal-600' },
    { label: 'Pending Requests', value: stats.pendingRequests ?? 0, icon: Clock, color: 'bg-amber-50 text-amber-600' },
    { label: 'Total Reviews', value: stats.totalReviews ?? 0, icon: Star, color: 'bg-orange-50 text-orange-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900">
          Platform Overview & Analytics
        </h2>
        <p className="text-sm text-slate-500">
          Real-time metrics across registered students, skills, learning requests, and reviews.
        </p>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-soft"
            >
              <div className={`h-9 w-9 rounded-xl ${card.color} flex items-center justify-center mb-3`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="font-display text-2xl font-extrabold text-slate-900">{card.value}</p>
              <p className="text-xs font-medium text-slate-500 mt-0.5">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft">
          <h3 className="text-base font-bold text-slate-900 mb-1">Skills by Category</h3>
          <p className="text-xs text-slate-500 mb-4">Distribution of active skills across categories</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.skillsByCategory || []}
                margin={{ top: 10, right: 16, left: -16, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft">
          <h3 className="text-base font-bold text-slate-900 mb-1">Requests by Status</h3>
          <p className="text-xs text-slate-500 mb-4">Learning exchange pipeline breakdown</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.requestsByStatus || []}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={85}
                  label
                >
                  {(charts.requestsByStatus || []).map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recently Registered Students */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft">
        <h3 className="text-base font-bold text-slate-900 mb-4">Recently Registered Students</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">College</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentStudents.map((st) => (
                <tr key={st._id}>
                  <td className="py-3 pr-4 font-semibold text-slate-900">{st.fullName}</td>
                  <td className="py-3 pr-4 text-slate-600">{st.email}</td>
                  <td className="py-3 pr-4 text-slate-600">{st.college}</td>
                  <td className="py-3 pr-4">
                    <Badge status={st.status} />
                  </td>
                  <td className="py-3 text-slate-500">{formatDate(st.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
