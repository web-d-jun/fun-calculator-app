import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  appName: "fun-calculator-app",
  brand: {
    displayName: "팝 계산기",
    primaryColor: "#FF5C8A",
    icon: "", // 화면에 노출될 앱의 아이콘 이미지 주소로 바꿔주세요.
  },
  web: {
    host: "localhost",
    port: 5173,
    commands: {
      dev: "vite dev",
      build: "vite build",
    },
  },
  permissions: [],
  outdir: "dist",
});
