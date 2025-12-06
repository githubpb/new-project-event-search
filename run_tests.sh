#!/bin/sh
set -eu

TASK_ID="$1"

if [ -z "$TASK_ID" ]; then
  echo "Usage: ./run_tests.sh [task-id]"
  exit 2
fi

# Install deps
npm ci --silent

# Run task tests
node utilities/run_tasks.js "$TASK_ID"
