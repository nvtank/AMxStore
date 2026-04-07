export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-gray-200 rounded w-1/3" />
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
        <div className="pt-3 border-t border-gray-50">
          <div className="h-5 bg-gray-200 rounded w-2/5" />
        </div>
      </div>
    </div>
  );
}
