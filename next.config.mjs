/**
 * Static export for GitHub Pages.
 *
 * This is a project repository rather than a user site, so Pages serves it from
 * a sub-path: https://harshal-abdulla.github.io/Sketchpad-Retro-Computing/
 * That is what `basePath` and `assetPrefix` are for. Without them every script,
 * stylesheet and link resolves to the domain root and the whole page 404s.
 *
 * `basePath` is deliberately NOT conditional on NODE_ENV. It means `npm run dev`
 * also serves at /Sketchpad-Retro-Computing, which looks odd the first time, but
 * it means development matches production exactly and a broken path shows up
 * locally instead of only after a deploy.
 *
 * If this repo is ever renamed, change REPO below and nothing else.
 */
const REPO = "/Sketchpad-Retro-Computing";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  // Emit /simulator/index.html rather than /simulator.html, so Pages serves the
  // same URLs the dev server does.
  trailingSlash: true,
  basePath: REPO,
  assetPrefix: REPO,
};

export default nextConfig;
