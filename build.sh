#!/usr/bin/env sh
set -e

# Output is limited to dist/. Cloudflare reads _headers from this directory
# and does not publish that file as a public asset.
rm -rf dist
mkdir -p dist/assets/brand dist/assets/fonts dist/css dist/js/components dist/js/core

cp index.html _headers robots.txt sitemap.xml dist/
cp assets/brand/favicon.ico dist/favicon.ico

cp assets/brand/apple-touch-icon.png \
  assets/brand/favicon-16.png \
  assets/brand/favicon-32.png \
  assets/brand/favicon.ico \
  assets/brand/favicon.svg \
  assets/brand/yanlai-primary-dark.svg \
  assets/brand/yanlai-primary-light.svg \
  dist/assets/brand/

cp assets/fonts/manrope-latin-300.woff2 \
  assets/fonts/manrope-latin-400.woff2 \
  assets/fonts/manrope-latin-600.woff2 \
  assets/fonts/instrument-serif-latin-400.woff2 \
  assets/fonts/Manrope-OFL.txt \
  assets/fonts/InstrumentSerif-OFL.txt \
  dist/assets/fonts/

cp css/base.css \
  css/header.css \
  css/headquarters.css \
  css/hero.css \
  css/home.css \
  css/layers.css \
  css/tokens.css \
  dist/css/

cp js/main.js dist/js/
cp js/components/header.js js/components/headquarters.js js/components/hero.js dist/js/components/
cp js/core/motion-preferences.js js/core/pointer-tilt.js js/core/scene-visibility.js js/core/scroll-progress.js dist/js/core/
