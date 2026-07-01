#!/bin/sh
# Runs pending Prisma migrations then starts the API.
set -e

echo "Applying database migrations..."
npx prisma migrate deploy --schema prisma/schema.prisma || echo "migrate deploy skipped/failed (continuing)"

echo "Starting DESTA backend..."
node apps/backend/dist/main.js
