import { Skeleton } from "@/components/ui/skeleton";

export function SkeletonLoader() {
  return (
    <div className="flex gap-10 p-4 w-full flex-wrap">
      {[...Array(10)].map((_, index) => (
        <Skeleton key={index} className="h-48 w-80 rounded-md" />
      ))}
    </div>
  );
}
