import { useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, Clock, Coins, Send } from 'lucide-react';
import Modal from '../common/Modal';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const SendRequestModal = ({ skill, isOpen, onClose, onSuccess }) => {
  const { user, creditSystemEnabled, refreshUser } = useAuth();
  const [form, setForm] = useState({
    offeredSkill: '',
    preferredDate: '',
    preferredTime: '',
    durationHours: 1,
    message: '',
    useCredit: false,
  });
  const [submitting, setSubmitting] = useState(false);

  if (!skill) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.preferredDate || !form.preferredTime || !form.message.trim()) {
      toast.error('Please enter preferred date, time, and a message.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/requests', {
        skillId: skill._id,
        ...form,
      });
      toast.success(data.message || 'Learning request sent!');
      if (form.useCredit) await refreshUser();
      setForm({
        offeredSkill: '',
        preferredDate: '',
        preferredTime: '',
        durationHours: 1,
        message: '',
        useCredit: false,
      });
      if (onSuccess) onSuccess(data.request);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Request to Learn: ${skill.name}`}
      subtitle={`Mentor: ${skill.user?.fullName} • ${skill.teachingMode} (${skill.availableTime})`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Skill You Can Offer in Return (Optional)
          </label>
          <input
            type="text"
            value={form.offeredSkill}
            onChange={(e) => setForm({ ...form, offeredSkill: e.target.value })}
            placeholder="e.g. Python, Figma UI Design, Public Speaking"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-indigo-500" /> Preferred Date *
              </span>
            </label>
            <input
              type="date"
              required
              value={form.preferredDate}
              onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-indigo-500" /> Preferred Time *
              </span>
            </label>
            <input
              type="text"
              required
              value={form.preferredTime}
              onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
              placeholder="e.g. 5:30 PM"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Session Duration (Hours)
          </label>
          <select
            value={form.durationHours}
            onChange={(e) => setForm({ ...form, durationHours: Number(e.target.value) })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value={1}>1 Hour</option>
            <option value={2}>2 Hours</option>
            <option value={3}>3 Hours</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Introduction & Learning Goals *
          </label>
          <textarea
            rows={3}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Introduce yourself and share what topics you'd like to cover..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {creditSystemEnabled && (user?.credits || 0) > 0 && (
          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 cursor-pointer">
            <input
              type="checkbox"
              checked={form.useCredit}
              onChange={(e) => setForm({ ...form, useCredit: e.target.checked })}
              className="mt-0.5 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
            />
            <div className="text-xs">
              <span className="font-semibold text-indigo-900 inline-flex items-center gap-1">
                <Coins className="h-3.5 w-3.5 text-indigo-600" /> Attach 1 Skill Credit (Optional)
              </span>
              <p className="text-indigo-700/80 mt-0.5">
                You have {user.credits} credits. Refunded automatically if declined or cancelled.
              </p>
            </div>
          </label>
        )}

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60 shadow-sm transition"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Sending...' : 'Send Learning Request'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default SendRequestModal;
