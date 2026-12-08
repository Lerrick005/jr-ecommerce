export default function ShopLoading() {
  return (
    <div className="bg-ivory min-h-screen">
      <div className="jr-container py-16 lg:py-20">
        <div className="h-4 w-24 bg-line/50 animate-pulse mb-4"></div>
        <div className="h-10 w-64 bg-line/50 animate-pulse mb-4"></div>
        <div className="h-4 w-32 bg-line/50 animate-pulse"></div>
      </div>

      <div className="jr-container">
        <div className="flex justify-between border-y border-line py-4 mb-10">
          <div className="h-4 w-16 bg-line/50 animate-pulse"></div>
          <div className="flex gap-6">
            <div className="h-4 w-16 bg-line/50 animate-pulse"></div>
            <div className="h-4 w-24 bg-line/50 animate-pulse"></div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-portrait bg-line/50 mb-3"></div>
              <div className="h-4 w-3/4 bg-line/50 mb-2"></div>
              <div className="h-3 w-1/2 bg-line/50"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}