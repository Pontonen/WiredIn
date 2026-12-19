import { Suspense } from "react";
import { ExploreView } from "@/components/explore/ExploreView";

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="px-6 py-12 text-sm text-zinc-500">
          Laddar sökning...
        </div>
      }
    >
      <ExploreView />
    </Suspense>
  );
}
