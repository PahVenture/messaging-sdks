# Pah Venture Messaging — Reusable OpenAPI SDK Generator Pipeline

This folder contains a zero-dependency OpenAPI 3.1 SDK generator that produces idiomatic, developer-ready clients for the top 5 backend languages:

1. **TypeScript / JavaScript** (`typescript/`, `@pahventure/messaging`) — Zero runtime deps, native `fetch` + `node:crypto`
2. **Python** (`python/`, `pahventure-messaging`) — Zero external deps, Python 3.9+ `TypedDict` models
3. **Go** (`go/`, `github.com/PahVenture/messaging-sdks/go`) — Zero external deps, `context.Context` first
4. **Java** (`java/`, `com.pahventure:messaging-sdk`) — Java 17+ `java.net.http.HttpClient` + Jackson
5. **PHP** (`php/`, `pahventure/messaging`) — PHP 8.1+ PSR-4, zero third-party runtime deps

Every generated SDK covers all tagged REST resources, typed models, high-level messaging helpers (`sendText`, `sendTemplate`, `sendSticker`), automatic 3-step presigned media uploads with SHA-256 verification (`uploadFile`), and constant-time webhook signature verification across all 5 formats (`pvm`, `stripe`, `standard_webhooks`, `github`, `bearer`).

## Local Usage

Export the canonical OpenAPI 3.1 spec from the backend workspace (optional if using the live endpoint):

```bash
PVM_EXPORT_OPENAPI_PATH=scripts/sdks/openapi.json cargo test --workspace
```

Generate all 5 SDKs from a local spec or live production URL and run every available test suite:

```bash
# From local exported OpenAPI spec
./scripts/sdks/generate-sdks.sh \
  --spec scripts/sdks/openapi.json \
  --out /tmp/messaging-sdks \
  --test

# Or directly from live production OpenAPI 3.1 spec (ideal for CI/CD pipelines)
./scripts/sdks/generate-sdks.sh \
  --url https://messaging.pahventure.com/v1/openapi.json \
  --out /tmp/messaging-sdks \
  --test
```

## CI/CD Pipeline Reuse

The generator requires only **Node.js 18+** (no `npm install`, no Docker, no OpenAPI Generator JVM jar). Drop `scripts/sdks/` into any GitHub Actions workflow:

```yaml
- name: Regenerate & test all 5 SDKs
  run: |
    ./scripts/generate-sdks.sh \
      --url https://messaging.pahventure.com/v1/openapi.json \
      --out . \
      --test
```

Public SDK repository: https://github.com/PahVenture/messaging-sdks
