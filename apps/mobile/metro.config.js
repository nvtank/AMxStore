const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");

// Xác định vị trí thư mục hiện tại và thư mục gốc của toàn dự án (lùi 2 cấp)
const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// 1. Ép Metro phải quét cả thư mục gốc để tìm code và file cấu hình
config.watchFolders = [workspaceRoot];

// 2. Chỉ đường cho Metro tìm thư viện (tìm trong mobile trước, không có thì ra root tìm)
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

// 3. Chống xung đột đường dẫn khi Monorepo có nhiều module trùng nhau
config.resolver.disableHierarchicalLookup = true;

module.exports = withNativeWind(config, { input: "./global.css" });