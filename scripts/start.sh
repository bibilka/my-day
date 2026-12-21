#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

printf '%s\n' 'Checking Compose configuration...'
docker compose config --quiet

printf '%s\n' 'Running tests...'
./scripts/run-tests.sh

printf '%s\n' 'Building frontend...'
./scripts/build-frontend.sh

printf '%s\n' 'Preparing news cache directory...'
mkdir -p data/news

printf '%s\n' 'Building API image...'
docker compose build app

printf '%s\n' 'Building Nginx image...'
docker compose build nginx

printf '%s\n' 'Starting containers...'
docker compose up -d --no-build --force-recreate

printf '%s\n' 'Application started. Published address:'
docker compose port nginx 80