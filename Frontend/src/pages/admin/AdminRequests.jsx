import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/admin/requests', { params: { status } });
        setRequests(data.requests || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, [status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900">Learning Requests</h2>
          <p className="text-sm text-slate-500">Monitor all peer learning requests across the platform.</p>
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading learning requests..." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Skill</th>
                  <th className="py-3.5 px-4">Learner (Sender)</th>
                  <th className="py-3.5 px-4">Mentor (Receiver)</th>
                  <th className="py-3.5 px-4">Schedule</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((reqItem) => (
                  <tr key={reqItem._id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">{reqItem.skill?.name || 'Deleted Skill'}</p>
                      <p className="text-xs text-slate-500">{reqItem.skill?.category}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <p className="font-semibold text-slate-800">{reqItem.sender?.fullName}</p>
                      <p className="text-slate-500">{reqItem.sender?.college}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <p className="font-semibold text-slate-800">{reqItem.receiver?.fullName}</p>
                      <p className="text-slate-500">{reqItem.receiver?.college}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {reqItem.preferredDate} • {reqItem.preferredTime}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={reqItem.status} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {formatDate(reqItem.createdAt)}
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

export default AdminRequests;
