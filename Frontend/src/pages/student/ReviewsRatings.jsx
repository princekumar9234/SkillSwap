import { useEffect, useState } from 'react';
import { Star, MessageCircleHeart } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import StarRating from '../../components/common/StarRating';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

const ReviewsRatings = () => {
  const { user, refreshUser } = useAuth();
  const [received, setReceived] = useState([]);
  const [given, setGiven] = useState([]);
  const [pendingReviews, setPendingReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reviews/my');
      setReceived(data.received || []);
      setGiven(data.given || []);
      setPendingReviews(data.pendingReviews || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please write a review.');
      return;
    }
    setSubmitting(true);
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
      await fetchReviews();
      await refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading reviews and ratings..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Reviews & Ratings</h1>
          <p className="text-sm text-slate-500">
            Feedback from your completed learning exchanges.
          </p>
        </div>

        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-soft">
          <StarRating value={user?.averageRating || 0} size="md" />
          <div className="text-xs">
            <p className="font-bold text-slate-900">
              {user?.averageRating > 0 ? `${Number(user.averageRating).toFixed(1)} / 5.0` : 'No Ratings Yet'}
            </p>
            <p className="text-slate-500">{user?.totalReviews || 0} reviews received</p>
          </div>
        </div>
      </div>

      {/* Pending Reviews */}
      {pendingReviews.length > 0 && (
        <section className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-amber-900">
            Completed Exchanges Awaiting Your Review ({pendingReviews.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingReviews.map((reqItem) => {
              const peer =
                String(reqItem.sender?._id) === String(user?._id)
                  ? reqItem.receiver
                  : reqItem.sender;
              return (
                <div
                  key={reqItem._id}
                  className="bg-white rounded-xl p-4 border border-amber-200/80 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={peer?.profileImage} name={peer?.fullName} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {reqItem.skill?.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">With {peer?.fullName}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReviewTarget(reqItem)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-white hover:bg-amber-600 transition shrink-0"
                  >
                    Write Review
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Received Reviews */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Reviews Received ({received.length})
        </h2>
        {received.length === 0 ? (
          <EmptyState
            icon={MessageCircleHeart}
            title="No reviews received yet"
            description="Complete a skill exchange session and ask your peer to leave feedback."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {received.map((rev) => (
              <div
                key={rev._id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar src={rev.reviewer?.profileImage} name={rev.reviewer?.fullName} size="sm" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{rev.reviewer?.fullName}</p>
                      <p className="text-xs text-slate-500">{rev.reviewer?.college}</p>
                    </div>
                  </div>
                  <StarRating value={rev.rating} />
                </div>
                {rev.skill && <Badge variant="indigo">{rev.skill.name}</Badge>}
                <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                <p className="text-[11px] text-slate-400">{formatDate(rev.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Given Reviews */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Reviews You Gave ({given.length})
        </h2>
        {given.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 text-sm text-slate-500">
            You haven't submitted any reviews yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {given.map((rev) => (
              <div
                key={rev._id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={rev.reviewedStudent?.profileImage}
                      name={rev.reviewedStudent?.fullName}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {rev.reviewedStudent?.fullName}
                      </p>
                      <p className="text-xs text-slate-500">{rev.reviewedStudent?.college}</p>
                    </div>
                  </div>
                  <StarRating value={rev.rating} />
                </div>
                {rev.skill && <Badge variant="purple">{rev.skill.name}</Badge>}
                <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                <p className="text-[11px] text-slate-400">{formatDate(rev.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Submit Exchange Review"
        subtitle={reviewTarget?.skill?.name}
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Rating *</label>
            <StarRating value={rating} onChange={setRating} size="lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Written Review *
            </label>
            <textarea
              rows={4}
              required
              minLength={5}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what you learned and how helpful the session was..."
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
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Star className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ReviewsRatings;
