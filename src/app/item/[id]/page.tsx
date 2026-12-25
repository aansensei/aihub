import { getItem } from "@/lib/db";
import { ItemDetail } from "@/components/ItemDetail";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = getItem(id);
  if (!item) notFound();
  return <ItemDetail item={item} />;
}
