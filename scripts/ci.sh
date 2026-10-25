#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci
npm run typecheck
npm test
npm run build
npm run test:dist
