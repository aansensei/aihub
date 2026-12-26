import { DetailClient } from "@/components/DetailClient";
import { Suspense } from "react";

export default function ItemPage() {
  return <Suspense fallback={<div className="panel" role="status">Loading...</div>}><DetailClient /></Suspense>;
}
