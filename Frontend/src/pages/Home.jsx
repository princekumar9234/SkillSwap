import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  Globe,
  Palette,
  Video,
  MessageSquare,
  TrendingUp,
  Camera,
  BarChart3,
  Sparkles,
  UserPlus,
  Share2,
  Search,
  Handshake,
  Star,
  ChevronDown,
  Award,
  Users,
  BookOpen,
  CheckCircle2,
  Repeat2,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Avatar from '../components/common/Avatar';
import api from '../services/api';

const ICON_MAP = {
  Code2,
  Globe,
  Palette,
  Video,
  MessageSquare,
  TrendingUp,
  Camera,
  BarChart3,
  Sparkles,
};

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create Your Profile',
    description: 'Sign up with your college, department, and academic year in under a minute.',
    icon: UserPlus,
    color: 'from-indigo-500 to-blue-500',
  },
  {
    step: '02',
    title: 'Share Your Skills',
    description: 'List topics you can mentor others in, along with your preferred mode and schedule.',
    icon: Share2,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    step: '03',
    title: 'Find What You Want to Learn',
    description: 'Search across categories, ratings, and peer mentors from colleges worldwide.',
    icon: Search,
    color: 'from-purple-500 to-indigo-500',
  },
  {
    step: '04',
    title: 'Connect & Exchange Knowledge',
    description: 'Send learning requests, chat in real time, complete sessions, and earn credits.',
    icon: Handshake,
    color: 'from-fuchsia-500 to-purple-600',
  },
];

const FAQS = [
  {
    q: 'Is SkillSwap completely free for students?',
    a: 'Yes! SkillSwap is 100% free with zero subscriptions or money transfers. Students teach peers what they know and earn skill credits to learn new skills.',
  },
  {
    q: 'Do I have to swap skills with the exact same student?',
    a: 'Not at all. While direct mutual swaps are great, our credit system lets you teach Python to one student and use your earned credit to learn UI/UX Design from someone else.',
  },
  {
    q: 'How are online vs. offline sessions handled?',
    a: 'Mentors specify whether they teach Online, Offline (on campus), or Both. Once your learning request is accepted, you can coordinate links or campus meetup spots directly in Messages.',
  },
  {
    q: 'How do reviews and ratings work?',
    a: 'After an accepted learning exchange is marked as Completed, participants can leave a 1–5 star rating and written feedback. Only genuine exchange participants can submit one review per session.',
  },
];

const Home = () => {
  const [platformData, setPlatformData] = useState({
    stats: { totalStudents: 0, availableSkills: 0, completedExchanges: 0, averageRating: 4.8 },
    featuredStudents: [],
    categories: [],
    testimonials: [],
  });
  const [openFaq, setOpenFaq] = useState(0);
  const [dbError, setDbError] = useState('');

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const { data } = await api.get('/students/public-stats');
        setPlatformData({
          stats: data.stats,
          featuredStudents: data.featuredStudents || [],
          categories: data.categories || [],
          testimonials: data.testimonials || [],
        });
      } catch (err) {
        setDbError(err.userMessage || 'Unable to load live community metrics.');
      }
    };
    fetchPublicData();
  }, []);

  const { stats, featuredStudents, categories, testimonials } = platformData;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {dbError && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs font-medium text-amber-800">
          {dbError}
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/70">
        <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-purple-200/40 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>Peer-to-Peer Campus Learning Network</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                Share Your Skills.{' '}
                <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Learn Without Limits.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Connect with verified college peers to teach what you master and learn what you need—without spending a single rupee or dollar. Trade Python for Graphic Design, Public Speaking for Data Science, and grow together.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/25 hover:-translate-y-0.5 transition-all"
                >
                  Explore Skills <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-700 shadow-sm hover:-translate-y-0.5 transition-all"
                >
                  Join Community
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Zero monetary fees
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Verified student profiles
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Real-time chat & credits
                </span>
              </div>
            </div>

            {/* Visual Skill Exchange Illustration Card */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-lg">
                <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur-xl opacity-20" />
                <div className="relative bg-white/95 backdrop-blur rounded-3xl border border-slate-200/90 shadow-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Live Exchange Match
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Matched • 1 Credit
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar name="Aarav Mehta" size="sm" />
                        <div>
                          <p className="text-xs font-bold text-slate-900">Aarav Mehta</p>
                          <p className="text-[11px] text-slate-500">CS • 3rd Year</p>
                        </div>
                      </div>
                      <p className="text-[11px] font-semibold text-indigo-700 uppercase">Teaches</p>
                      <p className="text-sm font-bold text-slate-900">Python & React Hooks</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar name="Maya Lin" size="sm" />
                        <div>
                          <p className="text-xs font-bold text-slate-900">Maya Lin</p>
                          <p className="text-[11px] text-slate-500">Design • 4th Year</p>
                        </div>
                      </div>
                      <p className="text-[11px] font-semibold text-purple-700 uppercase">Teaches</p>
                      <p className="text-sm font-bold text-slate-900">Figma UI/UX Systems</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold shadow">
                      <Repeat2 className="h-4 w-4" /> 1-on-1 Mutual Knowledge Swap
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-slate-800">5.0 Rating</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-600">Session Completed</span>
                    </div>
                    <span className="font-semibold text-indigo-600">+1 Credit Earned</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Statistics */}
      <section className="py-10 bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
              <Users className="h-6 w-6 mx-auto mb-2 text-indigo-200" />
              <p className="font-display text-3xl font-extrabold">{stats.totalStudents}+</p>
              <p className="text-xs sm:text-sm text-indigo-100 mt-1">Total Students</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
              <BookOpen className="h-6 w-6 mx-auto mb-2 text-indigo-200" />
              <p className="font-display text-3xl font-extrabold">{stats.availableSkills}+</p>
              <p className="text-xs sm:text-sm text-indigo-100 mt-1">Available Skills</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
              <Award className="h-6 w-6 mx-auto mb-2 text-indigo-200" />
              <p className="font-display text-3xl font-extrabold">{stats.completedExchanges}+</p>
              <p className="text-xs sm:text-sm text-indigo-100 mt-1">Completed Exchanges</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
              <Star className="h-6 w-6 mx-auto mb-2 text-amber-300 fill-amber-300" />
              <p className="font-display text-3xl font-extrabold">{stats.averageRating}</p>
              <p className="text-xs sm:text-sm text-indigo-100 mt-1">Average Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Simple Workflow</span>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            How SkillSwap Works
          </h2>
          <p className="mt-3 text-slate-600">
            Start teaching what you know and learning what inspires you in four intuitive steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft hover:shadow-card hover:-translate-y-1 transition-all"
              >
                <div className="flex items-center justify-between mb-5">
                  <div
                    className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${item.color} text-white flex items-center justify-center shadow-sm`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-slate-200">{item.step}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Skill Categories */}
      <section id="categories" className="py-20 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-purple-600">Discover Topics</span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
                Popular Skill Categories
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Browse all skills <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => {
              const Icon = ICON_MAP[cat.icon] || Sparkles;
              return (
                <Link
                  key={cat._id || cat.name}
                  to={`/explore?category=${encodeURIComponent(cat.name)}`}
                  className="group p-5 rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-indigo-300 shadow-sm hover:shadow-card transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">
                      {cat.skillCount} {cat.skillCount === 1 ? 'skill' : 'skills'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{cat.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Students */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Top Mentors</span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Featured Students
            </h2>
            <p className="mt-2 text-slate-600 text-sm">
              Meet active student mentors sharing real-world skills across campuses.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Explore mentors <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredStudents.map((student) => (
            <Link
              key={student._id}
              to={`/students/${student._id}`}
              className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft hover:shadow-card hover:-translate-y-1 transition-all flex flex-col"
            >
              <div className="flex items-center gap-3.5 mb-4">
                <Avatar src={student.profileImage} name={student.fullName} size="lg" />
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                    {student.fullName}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">{student.college}</p>
                  <p className="text-[11px] font-medium text-indigo-600">{student.department}</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 flex-1">{student.bio || 'Ready to exchange skills!'}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {(student.skills || []).slice(0, 2).map((sk) => (
                  <span
                    key={sk._id}
                    className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-medium truncate max-w-[160px]"
                  >
                    {sk.name}
                  </span>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {student.averageRating > 0 ? Number(student.averageRating).toFixed(1) : 'New'}
                </span>
                <span className="text-slate-500">{student.completedExchanges || 0} exchanges</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600">About SkillSwap</span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Built for Collaborative Student Growth
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Every campus is full of hidden expertise—coders who want to design, filmmakers who want to market, and speakers who want to analyze data. SkillSwap turns every student into both a mentor and a learner.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <p className="text-sm font-bold text-slate-900">Skill-for-Skill Economy</p>
                <p className="text-xs text-slate-500 mt-1">1 completed teaching hour earns 1 learning credit automatically.</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <p className="text-sm font-bold text-slate-900">Safe & Moderated</p>
                <p className="text-xs text-slate-500 mt-1">Direct messaging unlocks only after requests are mutually accepted.</p>
              </div>
            </div>
          </div>

          {/* Testimonials */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Recent Student Feedback
            </h3>
            {testimonials.length > 0 ? (
              testimonials.map((rev) => (
                <div
                  key={rev._id}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar src={rev.reviewer?.profileImage} name={rev.reviewer?.fullName} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{rev.reviewer?.fullName}</p>
                        <p className="text-xs text-slate-500">{rev.reviewer?.college}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {rev.rating}.0
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 italic">"{rev.comment}"</p>
                </div>
              ))
            ) : (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-500">
                Student reviews appear here as exchanges are completed.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Questions?</span>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-slate-900 hover:bg-slate-50 transition"
                >
                  <span className="text-sm sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-indigo-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 p-8 sm:p-12 text-center text-white shadow-xl">
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold">
            Ready to Start Your First Skill Swap?
          </h2>
          <p className="mt-3 text-indigo-100 max-w-xl mx-auto text-sm sm:text-base">
            Create your free student profile today and connect with learners and mentors across departments.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-6 py-3.5 rounded-2xl text-sm font-bold bg-white text-indigo-700 hover:bg-indigo-50 shadow transition"
            >
              Create Student Account
            </Link>
            <Link
              to="/explore"
              className="px-6 py-3.5 rounded-2xl text-sm font-bold bg-white/15 border border-white/30 text-white hover:bg-white/25 transition"
            >
              Browse Available Skills
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
