import { DetailClient } from "@/components/DetailClient";
import { Suspense } from "react";

export default function ItemPage() {
  return (
    <Suspense fallback={<p role="status">Loading...</p>}>
      <DetailClient />
    </Suspense>
  );
}
