import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages는 저장소 이름을 하위 경로로 사용
  basePath: isProduction ? "/console-log-viewer" : "",
};

export default nextConfig;
