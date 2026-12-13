import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  X,
  CheckCircle2,
  Ban,
  Calendar,
  Clock,
  MessageSquare,
  Star,
  Send,
  Inbox,
  History,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import StarRating from '../../components/common/StarRating';
import { formatDate } from '../../utils/formatters';

const LearningRequests = () => {
  const { refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('received'); // received | sent | history
  const [statusFilter, setStatusFilter] = useState('All');
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, sentRes] = await Promise.all([
        api.get('/requests/received'),
        api.get('/requests/sent'),
      ]);
      setReceived(recRes.data.requests || []);
      setSent(sentRes.data.requests || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleAction = async (id, action) => {
    try {
      const { data } = await api.put(`/requests/${id}/${action}`);
      toast.success(data.message || 'Request updated');
      await fetchRequests();
      await refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please write a review comment.');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post('/reviews', {
        learningRequestId: reviewTarget._id,
        rating,
        comment,
      });
      toast.success(data.message || 'Review submitted!');
      setReviewTarget(null);
      setRating(5);
      setComment('');
      await fetchRequests();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  const historyItems = [
    ...received.map((r) => ({ ...r, direction: 'received' })),
    ...sent.map((r) => ({ ...r, direction: 'sent' })),
  ]
    .filter((r) => ['Completed', 'Rejected', 'Cancelled'].includes(r.status))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  const currentList =
    activeTab === 'received'
      ? received.map((r) => ({ ...r, direction: 'received' }))
      : activeTab === 'sent'
      ? sent.map((r) => ({ ...r, direction: 'sent' }))
      : historyItems;

  const filteredList =
    statusFilter === 'All'
      ? currentList
      : currentList.filter((item) => item.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Learning Requests</h1>
          <p className="text-sm text-slate-500">
            Accept incoming mentoring requests, track sent requests, and complete exchanges.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('received')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
            activeTab === 'received'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Inbox className="h-4 w-4" /> Received ({received.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sent')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
            activeTab === 'sent'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Send className="h-4 w-4" /> Sent ({sent.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
            activeTab === 'history'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <History className="h-4 w-4" /> History ({historyItems.length})
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading learning requests..." />
      ) : filteredList.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No requests in this view"
          description="When you send or receive learning requests, they will appear here."
          action={
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Explore Skills
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredList.map((item) => {
            const peer = item.direction === 'received' ? item.sender : item.receiver;
            return (
              <div
                key={item._id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Badge status={item.status} />
                    <Badge variant="indigo">{item.skill?.category || 'Skill'}</Badge>
                    <span className="text-xs text-slate-400">
                      {item.direction === 'received' ? 'Incoming Request' : 'Sent Request'} •{' '}
                      {formatDate(item.createdAt)}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {item.skill?.name || 'Skill Session'}
                    </h3>
                    {item.offeredSkill && (
                      <p className="text-xs font-medium text-purple-700 mt-0.5">
                        Offered in exchange: {item.offeredSkill}
                      </p>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100">
                    "{item.message}"
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <Link
                      to={`/students/${peer?._id}`}
                      className="inline-flex items-center gap-2 font-semibold text-slate-800 hover:text-indigo-600"
                    >
                      <Avatar src={peer?.profileImage} name={peer?.fullName} size="xs" />
                      {peer?.fullName} ({peer?.college})
                    </Link>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-indigo-500" /> {item.preferredDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-indigo-500" /> {item.preferredTime} (
                      {item.durationHours || 1}h)
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {item.direction === 'received' && item.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAction(item._id, 'accept')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
                      >
                        <Check className="h-4 w-4" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(item._id, 'reject')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                      >
                        <X className="h-4 w-4" /> Reject
                      </button>
                    </>
                  )}

                  {item.direction === 'sent' && item.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => handleAction(item._id, 'cancel')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                    >
                      <Ban className="h-4 w-4" /> Cancel Request
                    </button>
                  )}

                  {item.status === 'Accepted' && (
                    <>
                      <Link
                        to={`/dashboard/messages?user=${peer?._id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
                      >
                        <MessageSquare className="h-4 w-4" /> Message
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleAction(item._id, 'complete')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 shadow-sm transition"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Mark Completed
                      </button>
                    </>
                  )}

                  {item.status === 'Completed' && !item.hasReviewed && (
                    <button
                      type="button"
                      onClick={() => setReviewTarget(item)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition"
                    >
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> Leave Review
                    </button>
                  )}

                  {item.status === 'Completed' && item.hasReviewed && (
                    <span className="text-xs font-semibold text-emerald-600 px-3 py-1.5 rounded-xl bg-emerald-50">
                      Reviewed ✓
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Rate Your Learning Exchange"
        subtitle={reviewTarget?.skill?.name}
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Rating *</label>
            <StarRating value={rating} onChange={setRating} size="lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Written Review *</label>
            <textarea
              rows={4}
              required
              minLength={5}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the session? Share helpful feedback for future students..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setReviewTarget(null)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReview}
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LearningRequests;
