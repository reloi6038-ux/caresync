export default function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200 shadow-soft ${hover ? 'hover:shadow-medium hover:-translate-y-0.5 transition-all duration-300' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
