// Tells TypeScript (and the VS Code editor) that importing a plain .css file just for its styles is fine,
// e.g.  import "./globals.css";  Newer editors otherwise show a red "Cannot find module" mark on these lines.
declare module "*.css";
