export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
      <div className="aspect-square bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100 animate-shimmer bg-[length:400%_100%]" />
      <div className="p-4 space-y-3">
        <div className="h-2.5 bg-slate-100 rounded-full w-1/4" />
        <div className="h-4 bg-slate-100 rounded-lg w-3/4" />
        <div className="h-3 bg-slate-100 rounded-lg w-1/2" />
        <div className="pt-3 border-t border-slate-50">
          <div className="h-5 bg-slate-100 rounded-lg w-2/5" />
        </div>
      </div>
    </div>
  );
}
