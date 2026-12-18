#!/usr/bin/env bash
# Makes Lesson Logic's 4 specialist AI models. Needs Ollama. Run again after editing models/.
set -euo pipefail
cd "$(dirname "$0")/.."
ollama pull gemma3:4b
for job in test parent slides grader; do
  ollama create "lessonlogic-$job" -f "models/$job.Modelfile"
done
