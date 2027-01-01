export function CardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-ivory-border bg-white">
      <div className="h-48 w-full bg-ivory-warm" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-24 rounded bg-ivory-warm" />
        <div className="h-5 w-3/4 rounded bg-ivory-warm" />
        <div className="h-4 w-full rounded bg-ivory-warm" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-6 w-24 rounded bg-ivory-warm" />
          <div className="h-9 w-28 rounded-full bg-ivory-warm" />
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container-royal py-12">
      <div className="mb-8 h-8 w-64 animate-pulse rounded bg-ivory-warm" />
      <div className="grid gap-6 md:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}
