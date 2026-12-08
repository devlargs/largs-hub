import { defineConfig } from "vite";

// Relative asset paths, so the same build works on GitHub Pages under
// /largs-hub/ and on a custom domain at /.
export default defineConfig({
  base: "./",
});
