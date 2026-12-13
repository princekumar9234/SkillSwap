const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center shadow-soft">
      {Icon && (
        <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

export default EmptyState;
