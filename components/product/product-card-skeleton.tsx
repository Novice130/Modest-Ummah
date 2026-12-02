/** Same shape as ProductCard so nothing shifts when data arrives. */
export function ProductCardSkeleton() {
  return (
    <div className="h-full flex flex-col" aria-hidden>
      <div className="aspect-[4/5] w-full rounded-xl skeleton" />
      <div className="pt-3 space-y-2">
        <div className="h-4 w-4/5 rounded skeleton" />
        <div className="h-4 w-16 rounded skeleton" />
        <div className="h-11 w-full rounded-full skeleton mt-3" />
      </div>
    </div>
  );
}

export default ProductCardSkeleton;
