import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Send, Star, User as UserIcon, Clock } from 'lucide-react';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import { getImageUrl } from '../../utils/formatters';

const LEVEL_VARIANTS = {
  Beginner: 'emerald',
  Intermediate: 'indigo',
  Advanced: 'purple',
};

const SkillCard = ({
  skill,
  onRequestSkill,
  onToggleWishlist,
  isWishlisted = false,
  currentUserId,
}) => {
  const teacher = skill.user || {};
  const isOwner = currentUserId && String(teacher._id) === String(currentUserId);
  const skillImg = getImageUrl(skill.image);

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden">
      {skillImg && (
        <div className="h-36 w-full overflow-hidden bg-slate-100">
          <img
            src={skillImg}
            alt={skill.name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge variant="indigo">{skill.category}</Badge>
          <div className="flex items-center gap-1.5">
            <Badge variant={LEVEL_VARIANTS[skill.experienceLevel] || 'default'}>
              {skill.experienceLevel}
            </Badge>
            {onToggleWishlist && !isOwner && (
              <button
                type="button"
                onClick={() => onToggleWishlist(skill._id)}
                className={`p-1.5 rounded-lg border transition ${
                  isWishlisted
                    ? 'bg-purple-50 border-purple-200 text-purple-600'
                    : 'bg-white border-slate-200 text-slate-400 hover:text-purple-600 hover:border-purple-200'
                }`}
                title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Bookmark className={`h-4 w-4 ${isWishlisted ? 'fill-purple-600' : ''}`} />
              </button>
            )}
          </div>
        </div>

        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
          {skill.name}
        </h3>

        <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1 leading-relaxed">
          {skill.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 font-medium text-slate-700">
            <MapPin className="h-3.5 w-3.5 text-indigo-500" />
            {skill.teachingMode}
          </span>
          {skill.availableTime && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {skill.availableTime}
            </span>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <Link
            to={`/students/${teacher._id}`}
            className="flex items-center gap-2.5 min-w-0 group/profile"
          >
            <Avatar src={teacher.profileImage} name={teacher.fullName} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate group-hover/profile:text-indigo-600">
                {teacher.fullName || 'Student'}
              </p>
              <p className="text-xs text-slate-500 truncate">{teacher.college}</p>
            </div>
          </Link>

          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold shrink-0">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{teacher.averageRating > 0 ? Number(teacher.averageRating).toFixed(1) : 'New'}</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            to={`/students/${teacher._id}`}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
          >
            <UserIcon className="h-3.5 w-3.5" />
            View Profile
          </Link>

          {isOwner ? (
            <Link
              to="/dashboard/skills"
              className="inline-flex items-center justify-center px-3 py-2 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
            >
              Manage Skill
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onRequestSkill(skill)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-sm transition"
            >
              <Send className="h-3.5 w-3.5" />
              Request
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SkillCard;
