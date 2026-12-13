import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import Badge from '../../components/common/Badge';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reviews');
      setReviews(data.reviews || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Remove this review? Student average rating will recalculate automatically.')) {
      return;
    }
    try {
      const { data } = await api.delete(`/admin/reviews/${id}`);
      toast.success(data.message);
      setReviews((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900">Monitor Reviews</h2>
        <p className="text-sm text-slate-500">
          Audit peer ratings and written feedback across completed exchanges.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading reviews..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {rev.reviewer?.fullName} → {rev.reviewedStudent?.fullName}
                  </p>
                  <p className="text-xs text-slate-500">{formatDate(rev.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StarRating value={rev.rating} />
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(rev._id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                    title="Remove review"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {rev.skill && <Badge variant="indigo">{rev.skill.name}</Badge>}
              <p className="text-sm text-slate-600">{rev.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReviews;
