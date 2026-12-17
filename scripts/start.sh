#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

printf '%s\n' 'Running tests...'
./scripts/run-tests.sh

printf '%s\n' 'Building frontend...'
./scripts/build-frontend.sh

printf '%s\n' 'Building and starting containers...'
mkdir -p data/news
docker compose up -d --build --force-recreate

printf '%s\n' 'Application started: http://localhost:8080'
