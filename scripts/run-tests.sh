#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

docker compose run --rm --no-deps --user "$(id -u):$(id -g)" frontend sh -c 'npm ci && npm test'
