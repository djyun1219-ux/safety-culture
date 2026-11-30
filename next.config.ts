import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 예전 '프롬프트 실행 보고서' 주소는 결과 내보내기로 보낸다
  async redirects() {
    return [{ source: "/report", destination: "/export", permanent: true }];
  },
};

export default nextConfig;
