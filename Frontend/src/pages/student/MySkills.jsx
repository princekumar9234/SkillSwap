import { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Clock, MapPin, Sparkles, BookOpen, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  DAYS_OF_WEEK,
  DEFAULT_CATEGORIES,
  EXPERIENCE_LEVELS,
  TEACHING_MODES,
} from '../../utils/constants';
import { getImageUrl } from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  category: DEFAULT_CATEGORIES[0],
  description: '',
  experienceLevel: 'Intermediate',
  teachingMode: 'Online',
  availableDays: ['Monday', 'Wednesday'],
  availableTime: '5:00 PM - 7:00 PM',
};

const MySkills = () => {
  const { user, refreshUser } = useAuth();
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [newInterest, setNewInterest] = useState('');
  const [savingInterest, setSavingInterest] = useState(false);

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const [skillsRes, catRes] = await Promise.all([
        api.get('/skills/my'),
        api.get('/skills/categories'),
      ]);
      setSkills(skillsRes.data.skills || []);
      if (catRes.data.categories?.length) {
        setCategories(catRes.data.categories.map((c) => c.name));
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const openCreateModal = () => {
    setEditingSkill(null);
    setForm({ ...EMPTY_FORM, category: categories[0] || DEFAULT_CATEGORIES[0] });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEditModal = (skill) => {
    setEditingSkill(skill);
    setForm({
      name: skill.name,
      category: skill.category,
      description: skill.description,
      experienceLevel: skill.experienceLevel,
      teachingMode: skill.teachingMode,
      availableDays: skill.availableDays || [],
      availableTime: skill.availableTime || '',
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((d) => d !== day)
        : [...prev.availableDays, day],
    }));
  };

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    if (form.description.trim().length < 10) {
      toast.error('Please write at least 10 characters describing what you teach.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('category', form.category);
      formData.append('description', form.description);
      formData.append('experienceLevel', form.experienceLevel);
      formData.append('teachingMode', form.teachingMode);
      formData.append('availableTime', form.availableTime);
      formData.append('availableDays', JSON.stringify(form.availableDays));
      if (imageFile) {
        formData.append('image', imageFile);
      }

      if (editingSkill) {
        const { data } = await api.put(`/skills/${editingSkill._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message || 'Skill updated!');
      } else {
        const { data } = await api.post('/skills', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message || 'Skill added!');
      }

      setModalOpen(false);
      await fetchSkills();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSkill = async (skillId) => {
    try {
      await api.delete(`/skills/${skillId}`);
      toast.success('Skill deleted');
      setSkills((prev) => prev.filter((s) => s._id !== skillId));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const updateSkillsToLearn = async (updatedList) => {
    setSavingInterest(true);
    try {
      await api.put('/students/profile', { skillsToLearn: updatedList });
      await refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingInterest(false);
    }
  };

  const handleAddInterest = async (e) => {
    e.preventDefault();
    const trimmed = newInterest.trim();
    if (!trimmed) return;
    const current = user?.skillsToLearn || [];
    if (current.includes(trimmed)) {
      setNewInterest('');
      return;
    }
    await updateSkillsToLearn([...current, trimmed]);
    setNewInterest('');
    toast.success('Learning interest added!');
  };

  const handleRemoveInterest = async (item) => {
    const current = user?.skillsToLearn || [];
    await updateSkillsToLearn(current.filter((i) => i !== item));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">My Skills</h1>
          <p className="text-sm text-slate-500">
            Manage the skills you teach and the topics you want to learn from peers.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-sm transition"
        >
          <Plus className="h-4 w-4" /> Add Skill to Teach
        </button>
      </div>

      {/* Skills I Teach */}
      {loading ? (
        <LoadingSpinner label="Loading your listed skills..." />
      ) : skills.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="You haven't listed any skills yet"
          description="Share a skill you are confident in—like Python, Figma, Video Editing, or Public Speaking—so peers can request sessions with you."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" /> Add Your First Skill
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map((skill) => {
            const imgUrl = getImageUrl(skill.image);
            return (
              <div
                key={skill._id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-soft overflow-hidden flex flex-col"
              >
                {imgUrl && (
                  <img src={imgUrl} alt={skill.name} className="h-36 w-full object-cover" />
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <Badge variant="indigo">{skill.category}</Badge>
                    <Badge variant="purple">{skill.experienceLevel}</Badge>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{skill.name}</h3>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1">{skill.description}</p>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                    <p className="inline-flex items-center gap-1.5 mr-4">
                      <MapPin className="h-3.5 w-3.5 text-indigo-500" /> {skill.teachingMode}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-indigo-500" /> {skill.availableTime}
                    </p>
                    {(skill.availableDays || []).length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {skill.availableDays.map((day) => (
                          <span
                            key={day}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px]"
                          >
                            {day.slice(0, 3)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(skill)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(skill._id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Skills I Want to Learn */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Skills I Want to Learn</h2>
            <p className="text-xs text-slate-500">
              Let mentors know what you're looking for and improve your dashboard recommendations.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddInterest} className="flex flex-col sm:flex-row gap-2.5 max-w-lg">
          <input
            type="text"
            value={newInterest}
            onChange={(e) => setNewInterest(e.target.value)}
            placeholder="e.g. DaVinci Resolve, Machine Learning, UI Design"
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={savingInterest}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-60 transition"
          >
            Add Interest
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {(user?.skillsToLearn || []).length === 0 ? (
            <p className="text-xs text-slate-400">No learning interests saved yet.</p>
          ) : (
            user.skillsToLearn.map((item) => (
              <Badge key={item} variant="purple" className="gap-1.5 py-1 px-3 text-xs">
                {item}
                <button
                  type="button"
                  onClick={() => handleRemoveInterest(item)}
                  className="hover:text-rose-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* Create / Edit Skill Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSkill ? 'Edit Skill' : 'Add a New Skill to Teach'}
        subtitle="Provide clear details so students know what they will learn"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSaveSkill} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Skill Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Python Automation"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description *</label>
            <textarea
              rows={3}
              required
              minLength={10}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Explain what topics, tools, or projects you will cover..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Experience Level *
              </label>
              <select
                value={form.experienceLevel}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Teaching Mode *</label>
              <select
                value={form.teachingMode}
                onChange={(e) => setForm({ ...form, teachingMode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                {TEACHING_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Available Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((day) => {
                const selected = form.availableDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      selected
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Available Time *</label>
              <input
                type="text"
                required
                value={form.availableTime}
                onChange={(e) => setForm({ ...form, availableTime: e.target.value })}
                placeholder="e.g. 5:00 PM - 7:00 PM"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Cover Image (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : editingSkill ? 'Save Changes' : 'Publish Skill'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MySkills;
