import { Link } from 'react-router-dom';
import { Repeat2, Github, Linkedin, Twitter, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center">
                <Repeat2 className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-white">SkillSwap</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              A peer-to-peer student learning network where college talent grows through collaborative, zero-cost skill exchange.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-indigo-600 hover:text-white transition"
                aria-label="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-indigo-600 hover:text-white transition"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-indigo-600 hover:text-white transition"
                aria-label="Twitter"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="mailto:hello@skillswap.dev"
                className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-indigo-600 hover:text-white transition"
                aria-label="Email"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/explore" className="text-slate-400 hover:text-white transition">
                  Explore Skills
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="text-slate-400 hover:text-white transition">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#categories" className="text-slate-400 hover:text-white transition">
                  Categories
                </a>
              </li>
              <li>
                <a href="/#faq" className="text-slate-400 hover:text-white transition">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Community</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/register" className="text-slate-400 hover:text-white transition">
                  Join as a Student
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-slate-400 hover:text-white transition">
                  Student Login
                </Link>
              </li>
              <li>
                <Link to="/dashboard/skills" className="text-slate-400 hover:text-white transition">
                  Share a Skill
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-slate-400 hover:text-white transition">
                  Student Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Campus Promise</h4>
            <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/80 space-y-2">
              <p className="text-sm font-medium text-white">100% Free Knowledge Exchange</p>
              <p className="text-xs text-slate-400 leading-relaxed">
                No fees, no subscriptions. Earn skill credits by mentoring peers and spend them to learn something new.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SkillSwap – Student Skill Exchange Platform. Built for collaborative learning.</p>
          <div className="flex items-center gap-6">
            <a href="/#about" className="hover:text-slate-300 transition">
              Community Guidelines
            </a>
            <a href="/#faq" className="hover:text-slate-300 transition">
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
