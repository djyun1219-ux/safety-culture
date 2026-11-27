import type { Metadata } from "next";
import Report from "@/components/Report";

export const metadata: Metadata = { title: "프롬프트 실행 보고서 · 안전문화 진단·개선 플랫폼" };

export default function Page() {
  return <Report />;
}
