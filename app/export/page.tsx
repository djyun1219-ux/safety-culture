import type { Metadata } from "next";
import ExportPage from "@/components/ExportPage";

export const metadata: Metadata = { title: "결과 내보내기·백업 · 안전문화 진단·개선 플랫폼" };

export default function Page() {
  return <ExportPage />;
}
