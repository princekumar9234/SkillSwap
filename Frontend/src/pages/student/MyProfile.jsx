import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Save, Plus, X, ExternalLink, Award, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import { ACADEMIC_YEARS } from '../../utils/constants';

const MyProfile = () => {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    college: '',
    department: '',
    academicYear: ACADEMIC_YEARS[0],
    location: '',
    bio: '',
    github: '',
    linkedin: '',
    portfolio: '',
    twitter: '',
  });
  const [skillsToLearn, setSkillsToLearn] = useState([]);
  const [newInterest, setNewInterest] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || '',
        college: user.college || '',
        department: user.department || '',
        academicYear: user.academicYear || ACADEMIC_YEARS[0],
        location: user.location || '',
        bio: user.bio || '',
        github: user.socialLinks?.github || '',
        linkedin: user.socialLinks?.linkedin || '',
        portfolio: user.socialLinks?.portfolio || '',
        twitter: user.socialLinks?.twitter || '',
      });
      setSkillsToLearn(user.skillsToLearn || []);
    }
  }, [user]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5 MB.');
      return;
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const addInterest = () => {
    const trimmed = newInterest.trim();
    if (!trimmed) return;
    if (!skillsToLearn.includes(trimmed)) {
      setSkillsToLearn((prev) => [...prev, trimmed]);
    }
    setNewInterest('');
  };

  const removeInterest = (item) => {
    setSkillsToLearn((prev) => prev.filter((i) => i !== item));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('fullName', form.fullName);
      formData.append('college', form.college);
      formData.append('department', form.department);
      formData.append('academicYear', form.academicYear);
      formData.append('location', form.location);
      formData.append('bio', form.bio);
      formData.append(
        'socialLinks',
        JSON.stringify({
          github: form.github,
          linkedin: form.linkedin,
          portfolio: form.portfolio,
          twitter: form.twitter,
        })
      );
      formData.append('skillsToLearn', JSON.stringify(skillsToLearn));
      if (imageFile) {
        formData.append('profileImage', imageFile);
      }

      const { data } = await api.put('/students/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message || 'Profile updated!');
      setImageFile(null);
      await refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">My Profile</h1>
          <p className="text-sm text-slate-500">
            Keep your public student profile updated so peers know what you teach and learn.
          </p>
        </div>
        {user?._id && (
          <Link
            to={`/students/${user._id}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 shadow-sm transition"
          >
            <ExternalLink className="h-4 w-4" /> View Public Profile
          </Link>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Summary Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft text-center space-y-4">
            <div className="relative inline-block">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-24 w-24 rounded-full object-cover ring-4 ring-indigo-50 mx-auto"
                />
              ) : (
                <Avatar src={user?.profileImage} name={user?.fullName} size="2xl" className="mx-auto" />
              )}
              <label
                className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center cursor-pointer shadow hover:bg-indigo-700 transition"
                title="Change profile picture"
              >
                <Camera className="h-4 w-4" />
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">{user?.fullName}</h2>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100">
                <p className="text-sm font-bold text-amber-700 inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {user?.averageRating > 0 ? Number(user.averageRating).toFixed(1) : 'New'}
                </p>
                <p className="text-[11px] text-amber-800">{user?.totalReviews || 0} Reviews</p>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100">
                <p className="text-sm font-bold text-indigo-700 inline-flex items-center gap-1">
                  <Award className="h-4 w-4" /> {user?.completedExchanges || 0}
                </p>
                <p className="text-[11px] text-indigo-800">Completed Swaps</p>
              </div>
            </div>
          </div>

          {/* Skills I want to learn */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Skills I Want to Learn</h3>
              <p className="text-xs text-slate-500">Used to personalize skill recommendations</p>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addInterest();
                  }
                }}
                placeholder="e.g. Figma, React"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={addInterest}
                className="px-3 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {skillsToLearn.length === 0 ? (
                <p className="text-xs text-slate-400">No learning interests added yet.</p>
              ) : (
                skillsToLearn.map((item) => (
                  <Badge key={item} variant="purple" className="gap-1.5 py-1">
                    {item}
                    <button type="button" onClick={() => removeInterest(item)} className="hover:text-rose-600">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Edit Form */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-soft space-y-6">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Personal & Academic Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, Country"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              College / University *
            </label>
            <input
              type="text"
              required
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Course / Department *
              </label>
              <input
                type="text"
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Academic Year *</label>
              <select
                value={form.academicYear}
                onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Short Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell peers about your background, interests, and teaching style..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 pt-2">
            Social Links (Optional)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">GitHub URL</label>
              <input
                type="url"
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
                placeholder="https://github.com/username"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">LinkedIn URL</label>
              <input
                type="url"
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                placeholder="https://linkedin.com/in/username"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Portfolio Website</label>
              <input
                type="url"
                value={form.portfolio}
                onChange={(e) => setForm({ ...form, portfolio: e.target.value })}
                placeholder="https://yourportfolio.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Twitter / X</label>
              <input
                type="url"
                value={form.twitter}
                onChange={(e) => setForm({ ...form, twitter: e.target.value })}
                placeholder="https://x.com/username"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-sm disabled:opacity-60 transition"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default MyProfile;
