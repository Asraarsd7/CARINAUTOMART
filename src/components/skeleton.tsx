export function ListingSkeleton() {
  return (
    <div className="wrap pt-20 pb-section" role="status" aria-label="Loading products">
      <div className="h-12 w-2/3 max-w-md bg-concrete" />
      <div className="mt-14 grid grid-cols-2 gap-px sm:grid-cols-3 lg:ml-[17.5rem] 2xl:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[3/4] animate-pulse border border-line bg-concrete/60" />)}</div>
    </div>
  );
}
