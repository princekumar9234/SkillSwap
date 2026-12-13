import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, MessageSquare, User as UserIcon, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatTimeAgo } from '../../utils/formatters';

const Connections = () => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConnections = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/requests/connections');
        setConnections(data.connections || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchConnections();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">My Connections</h1>
        <p className="text-sm text-slate-500">
          Students you are connected with through accepted or completed learning exchanges.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading connections..." />
      ) : connections.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No connections yet"
          description="Once you accept a request or another student accepts yours, you will be connected and able to message directly."
          action={
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Explore Skills
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {connections.map(({ student, skills, lastMessage, unreadCount }) => (
            <div
              key={student._id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={student.profileImage} name={student.fullName} size="lg" />
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900 truncate">
                        {student.fullName}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">{student.college}</p>
                      <p className="text-[11px] font-medium text-indigo-600">
                        {student.department} • {student.academicYear}
                      </p>
                    </div>
                  </div>
                  {student.averageRating > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {Number(student.averageRating).toFixed(1)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {skills.slice(0, 3).map((sk) => (
                    <Badge key={sk} variant="indigo">
                      {sk}
                    </Badge>
                  ))}
                </div>

                {lastMessage && (
                  <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-2.5 border border-slate-100 line-clamp-2">
                    <span className="font-semibold text-slate-700">Last message:</span>{' '}
                    {lastMessage.content} ({formatTimeAgo(lastMessage.createdAt)})
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                <Link
                  to={`/students/${student._id}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
                >
                  <UserIcon className="h-3.5 w-3.5" /> Profile
                </Link>
                <Link
                  to={`/dashboard/messages?user=${student._id}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transition"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Chat {unreadCount > 0 ? `(${unreadCount})` : ''}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Connections;
