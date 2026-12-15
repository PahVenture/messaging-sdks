#!/usr/bin/env bash
set -euo pipefail

# Reusable CI/CD pipeline script to regenerate and optionally test all 5
# Pah Venture Messaging SDKs (TypeScript, Python, Go, Java, PHP) from OpenAPI 3.1.
#
# Examples:
#   ./scripts/sdks/generate-sdks.sh --spec scripts/sdks/openapi.json --out /tmp/sdks --test
#   ./scripts/sdks/generate-sdks.sh --url https://messaging.pahventure.com/v1/openapi.json --out . --test

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SPEC_PATH=""
SPEC_URL=""
OUT_DIR=""
RUN_TESTS=0
LANGS="typescript,python,go,java,php"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --spec) SPEC_PATH="$2"; shift 2 ;;
    --url) SPEC_URL="$2"; shift 2 ;;
    --out) OUT_DIR="$2"; shift 2 ;;
    --langs) LANGS="$2"; shift 2 ;;
    --test) RUN_TESTS=1; shift ;;
    -h|--help)
      echo "Usage: $0 [--spec <path> | --url <openapi-url>] --out <dir> [--langs ts,python,go,java,php] [--test]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

if [[ -z "$OUT_DIR" ]]; then
  echo "Error: --out <dir> is required" >&2
  exit 1
fi

GEN_ARGS=(--out "$OUT_DIR" --langs "$LANGS")
if [[ -n "$SPEC_URL" ]]; then
  GEN_ARGS+=(--url "$SPEC_URL")
elif [[ -n "$SPEC_PATH" ]]; then
  GEN_ARGS+=(--spec "$SPEC_PATH")
elif [[ -f "$SCRIPT_DIR/openapi.json" ]]; then
  GEN_ARGS+=(--spec "$SCRIPT_DIR/openapi.json")
fi

node "$SCRIPT_DIR/generate-sdks.mjs" "${GEN_ARGS[@]}"

if [[ "$RUN_TESTS" -eq 1 ]]; then
  echo ""
  echo "==> Running SDK verification suites in $OUT_DIR"

  if [[ -d "$OUT_DIR/typescript" ]]; then
    echo "--- [TypeScript] build & test ---"
    (
      cd "$OUT_DIR/typescript"
      if [[ -x "./node_modules/.bin/tsc" ]]; then
        ./node_modules/.bin/tsc -p tsconfig.json
      elif command -v tsc >/dev/null 2>&1; then
        tsc -p tsconfig.json
      else
        npm install --no-audit --no-fund --silent
        npm run build
      fi
      npm test
    )
  fi

  if [[ -d "$OUT_DIR/python" ]]; then
    echo "--- [Python] unittest ---"
    (cd "$OUT_DIR/python" && python3 -m unittest discover -s tests -v)
  fi

  if [[ -d "$OUT_DIR/go" ]] && command -v go >/dev/null 2>&1; then
    echo "--- [Go] go test ---"
    (cd "$OUT_DIR/go" && go test -v ./...)
  fi

  if [[ -d "$OUT_DIR/java" ]] && command -v mvn >/dev/null 2>&1; then
    echo "--- [Java] mvn test ---"
    (cd "$OUT_DIR/java" && mvn -q test)
  fi

  if [[ -d "$OUT_DIR/php" ]] && command -v php >/dev/null 2>&1; then
    echo "--- [PHP] syntax lint & phpunit ---"
    find "$OUT_DIR/php/src" "$OUT_DIR/php/tests" -name '*.php' -exec php -l {} \;
    if command -v composer >/dev/null 2>&1; then
      (cd "$OUT_DIR/php" && composer install --no-interaction --quiet && composer test)
    fi
  fi
fi
