"use client";
import { byKey } from "@/chapters/registry";

export default function ChapterView({ ch }: { ch: string }) {
  const def = byKey(ch);
  if (!def) return null;
  const View = def.mod.View;
  return <View />;
}
