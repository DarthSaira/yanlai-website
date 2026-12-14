#!/usr/bin/env sh
set -e

rm -rf dist
mkdir -p dist

cp index.html styles.css design-system.css script.js _headers dist/
cp -R assets css js dist/
