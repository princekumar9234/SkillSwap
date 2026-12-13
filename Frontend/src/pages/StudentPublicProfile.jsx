import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  GraduationCap,
  Award,
  Github,
  Linkedin,
  Globe,
  Twitter,
  ArrowLeft,
  BookOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Avatar from '../components/common/Avatar';
import Badge from '../components/common/Badge';
import StarRating from '../components/common/StarRating';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SkillCard from '../components/skills/SkillCard';
import SendRequestModal from '../components/requests/SendRequestModal';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatters';

const StudentPublicProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [skills, setSkills] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/students/${id}`);
        setStudent(data.student);
        setSkills(data.skills || []);
        setReviews(data.reviews || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  const handleRequestSkill = (skill) => {
    if (!user) {
      toast('Please sign in to send a learning request.', { icon: '🔐' });
      navigate('/login');
      return;
    }
    setSelectedSkill({ ...skill, user: student });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <LoadingSpinner label="Loading student profile..." />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-xl font-bold text-slate-900">Student profile not found</h2>
          <Link to="/explore" className="mt-4 text-sm font-semibold text-indigo-600">
            Back to Explore Skills
          </Link>
        </div>
      </div>
    );
  }

  const links = student.socialLinks || {};

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Explore Skills
        </Link>

        {/* Profile Header Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="h-28 bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600" />
          <div className="px-6 sm:px-8 pb-8 -mt-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-end gap-5">
                <Avatar src={student.profileImage} name={student.fullName} size="2xl" />
                <div className="space-y-1 pt-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {student.fullName}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap className="h-4 w-4 text-indigo-500" />
                      {student.college} • {student.department} ({student.academicYear})
                    </span>
                    {student.location && (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <MapPin className="h-4 w-4 text-slate-400" /> {student.location}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-100 text-center">
                  <StarRating value={student.averageRating} showValue />
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    {student.totalReviews || 0} reviews
                  </p>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 text-center">
                  <p className="text-sm font-bold text-indigo-700 inline-flex items-center gap-1">
                    <Award className="h-4 w-4" /> {student.completedExchanges || 0}
                  </p>
                  <p className="text-[11px] text-indigo-700">Completed Swaps</p>
                </div>
              </div>
            </div>

            {student.bio && (
              <p className="mt-6 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
                {student.bio}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-100">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Wants to Learn
                </p>
                <div className="flex flex-wrap gap-2">
                  {(student.skillsToLearn || []).length > 0 ? (
                    student.skillsToLearn.map((item) => (
                      <Badge key={item} variant="purple">
                        <BookOpen className="h-3 w-3 mr-1" /> {item}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">Open to learning new topics</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {links.github && (
                  <a
                    href={links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition"
                    title="GitHub"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                )}
                {links.linkedin && (
                  <a
                    href={links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition"
                    title="LinkedIn"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                )}
                {links.portfolio && (
                  <a
                    href={links.portfolio}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition"
                    title="Portfolio"
                  >
                    <Globe className="h-4 w-4" />
                  </a>
                )}
                {links.twitter && (
                  <a
                    href={links.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition"
                    title="Twitter"
                  >
                    <Twitter className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Skills Offered */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Skills {student.fullName.split(' ')[0]} Can Teach ({skills.length})
          </h2>
          {skills.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-sm text-slate-500">
              No skills listed yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {skills.map((skill) => (
                <SkillCard
                  key={skill._id}
                  skill={{ ...skill, user: student }}
                  currentUserId={user?._id}
                  onRequestSkill={handleRequestSkill}
                />
              ))}
            </div>
          )}
        </section>

        {/* Reviews */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Peer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-sm text-slate-500">
              No reviews received yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {reviews.map((rev) => (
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

export default StudentPublicProfile;
