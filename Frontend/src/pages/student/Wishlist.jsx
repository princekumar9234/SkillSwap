import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SendRequestModal from '../../components/requests/SendRequestModal';

const Wishlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(null);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/wishlist');
      setItems(data.wishlist || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (skillId) => {
    try {
      await api.delete(`/wishlist/${skillId}`);
      setItems((prev) => prev.filter((item) => String(item.skill?._id) !== String(skillId)));
      toast.success('Removed from wishlist');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Saved Wishlist</h1>
        <p className="text-sm text-slate-500">
          Keep track of skills you want to learn and send a learning request whenever you're ready.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading wishlist..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Your wishlist is empty"
          description="Save skills while browsing Explore Skills to revisit and book them later."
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
          {items.map(({ _id, skill }) => (
            <div
              key={_id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="indigo">{skill.category}</Badge>
                  <button
                    type="button"
                    onClick={() => handleRemove(skill._id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="text-base font-bold text-slate-900">{skill.name}</h3>
                <p className="text-xs text-slate-600 line-clamp-3">{skill.description}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100">
                <Link
                  to={`/students/${skill.user?._id}`}
                  className="flex items-center gap-2.5"
                >
                  <Avatar src={skill.user?.profileImage} name={skill.user?.fullName} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{skill.user?.fullName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{skill.user?.college}</p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => setSelectedSkill(skill)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transition"
                >
                  <Send className="h-3.5 w-3.5" /> Send Learning Request
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <SendRequestModal
        skill={selectedSkill}
        isOpen={Boolean(selectedSkill)}
        onClose={() => setSelectedSkill(null)}
      />
    </div>
  );
};

export default Wishlist;
