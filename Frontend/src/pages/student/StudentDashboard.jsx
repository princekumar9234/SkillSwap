import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  Clock,
  CheckCircle2,
  Award,
  Star,
  PlusCircle,
  Compass,
  Send,
  MessageSquare,
  Coins,
  ArrowRight,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SendRequestModal from '../../components/requests/SendRequestModal';
import { formatTimeAgo } from '../../utils/formatters';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(null);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/students/dashboard');
      setData(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading your dashboard..." />;

  const overview = data?.overview || {};
  const recentRequests = data?.recentRequests || [];
  const recommendedSkills = data?.recommendedSkills || [];
  const recentlyJoined = data?.recentlyJoinedStudents || [];

  const statCards = [
    {
      label: 'Skills Offered',
      value: overview.totalSkillsOffered ?? 0,
      icon: Sparkles,
      bg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Skills to Learn',
      value: overview.skillsInterestedIn ?? 0,
      icon: BookOpen,
      bg: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Pending Requests',
      value: overview.pendingRequests ?? 0,
      icon: Clock,
      bg: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Accepted Requests',
      value: overview.acceptedRequests ?? 0,
      icon: CheckCircle2,
      bg: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Completed Exchanges',
      value: overview.completedExchanges ?? 0,
      icon: Award,
      bg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Average Rating',
      value: overview.averageRating > 0 ? `${Number(overview.averageRating).toFixed(1)} ★` : 'New',
      icon: Star,
      bg: 'bg-orange-50 text-orange-500',
    },
  ];

  const activityChartData = [
    { name: 'Skills Offered', count: overview.totalSkillsOffered || 0 },
    { name: 'Pending', count: overview.pendingRequests || 0 },
    { name: 'Accepted', count: overview.acceptedRequests || 0 },
    { name: 'Completed', count: overview.completedExchanges || 0 },
    { name: 'Wishlist', count: overview.wishlistCount || 0 },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner + Quick Actions */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
              <span>Welcome back to SkillSwap</span>
              {overview.creditSystemEnabled && (
                <span className="inline-flex items-center gap-1 pl-2 border-l border-white/25">
                  <Coins className="h-3.5 w-3.5 text-amber-300" /> {overview.credits ?? 0} Credits
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
              Hello, {user?.fullName?.split(' ')[0]}! 👋
            </h1>
            <p className="text-sm text-indigo-100 max-w-xl">
              Share your expertise with classmates, manage incoming requests, and book your next peer learning session.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/dashboard/skills"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 text-xs sm:text-sm font-bold shadow hover:bg-indigo-50 transition"
            >
              <PlusCircle className="h-4 w-4" /> Add Skill
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/25 transition"
            >
              <Compass className="h-4 w-4" /> Explore Skills
            </Link>
            <Link
              to="/dashboard/requests"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/25 transition"
            >
              <Send className="h-4 w-4" /> Requests
            </Link>
            <Link
              to="/dashboard/messages"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/25 transition"
            >
              <MessageSquare className="h-4 w-4" /> Messages
            </Link>
          </div>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-soft hover:shadow-card transition"
            >
              <div className={`h-9 w-9 rounded-xl ${card.bg} flex items-center justify-center mb-3`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="font-display text-2xl font-extrabold text-slate-900">{card.value}</p>
              <p className="text-xs font-medium text-slate-500 mt-0.5">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Analytics + Recent Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Activity Snapshot</h2>
              <p className="text-xs text-slate-500">Live overview of your skills & exchanges</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Learning Requests</h2>
              <p className="text-xs text-slate-500">Latest incoming and outgoing requests</p>
            </div>
            <Link
              to="/dashboard/requests"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center text-sm text-slate-500">
              <p>No learning requests yet.</p>
              <Link to="/explore" className="mt-2 text-xs font-semibold text-indigo-600">
                Explore skills to send your first request
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentRequests.map((reqItem) => {
                const peer = reqItem.direction === 'received' ? reqItem.sender : reqItem.receiver;
                return (
                  <div key={reqItem._id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar src={peer?.profileImage} name={peer?.fullName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {reqItem.skill?.name || 'Skill Session'}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {reqItem.direction === 'received' ? 'From' : 'To'} {peer?.fullName} •{' '}
                          {formatTimeAgo(reqItem.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Badge status={reqItem.status} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recommended Skills + Recently Joined Students */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recommended Skills for You</h2>
              <p className="text-xs text-slate-500">
                Matched to your learning interests and popular campus skills
              </p>
            </div>
            <Link
              to="/explore"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              See more <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recommendedSkills.map((skill) => (
              <div
                key={skill._id}
                className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 hover:bg-white hover:border-indigo-200 transition flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="indigo">{skill.category}</Badge>
                    <span className="text-xs font-semibold text-amber-600 inline-flex items-center gap-1">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {skill.user?.averageRating > 0
                        ? Number(skill.user.averageRating).toFixed(1)
                        : 'New'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{skill.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{skill.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2">
                  <Link
                    to={`/students/${skill.user?._id}`}
                    className="flex items-center gap-2 min-w-0"
                  >
                    <Avatar src={skill.user?.profileImage} name={skill.user?.fullName} size="xs" />
                    <span className="text-xs font-medium text-slate-700 truncate">
                      {skill.user?.fullName}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedSkill(skill)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition shrink-0"
                  >
                    Request
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft">
          <h2 className="text-base font-bold text-slate-900 mb-1">Recently Joined Students</h2>
          <p className="text-xs text-slate-500 mb-4">Connect with new peers in the community</p>

          <div className="space-y-3.5">
            {recentlyJoined.map((student) => (
              <Link
                key={student._id}
                to={`/students/${student._id}`}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition"
              >
                <Avatar src={student.profileImage} name={student.fullName} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900 truncate">{student.fullName}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {student.department} • {student.college}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <SendRequestModal
        skill={selectedSkill}
        isOpen={Boolean(selectedSkill)}
        onClose={() => setSelectedSkill(null)}
        onSuccess={fetchDashboard}
      />
    </div>
  );
};

export default StudentDashboard;
