import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Compass } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SkillCard from '../components/skills/SkillCard';
import SendRequestModal from '../components/requests/SendRequestModal';
import EmptyState from '../components/common/EmptyState';
import { CardSkeletonGrid } from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';
import { DEFAULT_CATEGORIES, EXPERIENCE_LEVELS, TEACHING_MODES } from '../utils/constants';

const ExploreSkills = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [experienceLevel, setExperienceLevel] = useState('All');
  const [teachingMode, setTeachingMode] = useState('All');
  const [minRating, setMinRating] = useState('0');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(null);

  useEffect(() => {
    api
      .get('/skills/categories')
      .then(({ data }) => {
        if (data.categories?.length) {
          setCategories(data.categories.map((c) => c.name));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user || user.role === 'admin') {
      setWishlistIds(new Set());
      return;
    }
    api
      .get('/wishlist')
      .then(({ data }) => {
        setWishlistIds(new Set((data.wishlist || []).map((item) => String(item.skill?._id))));
      })
      .catch(() => {});
  }, [user]);

  const fetchSkills = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/skills/search', {
        params: {
          q: search,
          category,
          experienceLevel,
          teachingMode,
          minRating,
          sort,
          page,
          limit: 9,
        },
      });
      setSkills(data.skills || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, category, experienceLevel, teachingMode, minRating, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSkills();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchSkills]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setExperienceLevel('All');
    setTeachingMode('All');
    setMinRating('0');
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  const handleRequestSkill = (skill) => {
    if (!user) {
      toast('Please sign in to send a learning request.', { icon: '🔐' });
      navigate('/login');
      return;
    }
    if (user.role === 'admin') {
      toast.error('Switch to a student account to send learning requests.');
      return;
    }
    setSelectedSkill(skill);
  };

  const handleToggleWishlist = async (skillId) => {
    if (!user) {
      toast('Sign in to save skills to your wishlist.', { icon: '🔖' });
      navigate('/login');
      return;
    }

    const exists = wishlistIds.has(String(skillId));
    try {
      if (exists) {
        await api.delete(`/wishlist/${skillId}`);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(String(skillId));
          return next;
        });
        toast.success('Removed from wishlist');
      } else {
        await api.post(`/wishlist/${skillId}`);
        setWishlistIds((prev) => new Set(prev).add(String(skillId)));
        toast.success('Added to wishlist!');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Skill Directory
            </span>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Explore Student Skills
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Search peer mentors by topic, experience level, teaching mode, and student rating.
            </p>
          </div>

          {/* Search & Filters Bar */}
          <div className="mt-7 bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by skill name, tool, or keyword (e.g. Python, Figma, SEO)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="highest_rated">Sort: Highest Rated</option>
              </select>

              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-slate-400 shrink-0 hidden sm:block" />
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={experienceLevel}
                onChange={(e) => {
                  setExperienceLevel(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Experience Levels</option>
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>

              <select
                value={teachingMode}
                onChange={(e) => {
                  setTeachingMode(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Teaching Modes</option>
                {TEACHING_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>

              <select
                value={minRating}
                onChange={(e) => {
                  setMinRating(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="0">Any Student Rating</option>
                <option value="4">4.0+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.8">4.8+ Stars</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-slate-600">
            Showing <span className="font-semibold text-slate-900">{skills.length}</span> of{' '}
            <span className="font-semibold text-slate-900">{pagination.total}</span> skills
          </p>
        </div>

        {loading ? (
          <CardSkeletonGrid count={6} />
        ) : skills.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="No matching skills found"
            description="Try adjusting your search keywords or clearing filters to see more student mentors."
            action={
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Clear All Filters
              </button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {skills.map((skill) => (
                <SkillCard
                  key={skill._id}
                  skill={skill}
                  currentUserId={user?._id}
                  isWishlisted={wishlistIds.has(String(skill._id))}
                  onToggleWishlist={handleToggleWishlist}
                  onRequestSkill={handleRequestSkill}
                />
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="px-3 text-xs font-semibold text-slate-600">
                  Page {pagination.page} of {pagination.pages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <SendRequestModal
        skill={selectedSkill}
        isOpen={Boolean(selectedSkill)}
        onClose={() => setSelectedSkill(null)}
      />

      <Footer />
    </div>
  );
};

export default ExploreSkills;
