import { notFound } from "next/navigation";
import ChapterView from "@/components/ChapterView";
import { CHAPTERS } from "@/lib/chapters";

export function generateStaticParams() {
  return CHAPTERS.map((ch) => ({ ch }));
}
export const dynamicParams = false;

export default async function Page({ params }: { params: Promise<{ ch: string }> }) {
  const { ch } = await params;
  if (!(CHAPTERS as readonly string[]).includes(ch)) notFound();
  return <ChapterView ch={ch} />;
}
