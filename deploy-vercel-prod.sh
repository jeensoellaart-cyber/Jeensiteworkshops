#!/usr/bin/env bash
set -euo pipefail

cd "$(cd "$(dirname "$0")" && pwd)"

exec npx vercel@latest --prod "$@"
npx vercel --prod