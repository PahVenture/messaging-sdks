import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

function writeText(root, relPath, content) {
  const full = join(root, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

const PY_RESERVED = new Set(['from', 'import', 'class', 'def', 'return', 'global', 'type', 'id', 'pass', 'lambda', 'None', 'True', 'False']);

function pyArgName(snake) {
  if (snake === 'id' || snake === 'type') return snake; // valid parameter name in Python
  return PY_RESERVED.has(snake) ? `${snake}_` : snake;
}

function pyType(t) {
  if (!t) return 'Any';
  switch (t.kind) {
    case 'string':
      return 'str';
    case 'integer':
      return 'int';
    case 'number':
      return 'float';
    case 'boolean':
      return 'bool';
    case 'ref':
      return t.name;
    case 'array':
      return `List[${pyType(t.itemType)}]`;
    case 'map':
      return `Dict[str, ${pyType(t.valueType)}]`;
    case 'binary':
      return 'bytes';
    default:
      return 'Any';
  }
}

function renderModels(ir) {
  const lines = [
    '# Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.',
    'from __future__ import annotations',
    'from typing import Any, Dict, List, TypedDict',
    '',
  ];

  for (const model of ir.models) {
    lines.push(`class ${model.name}(TypedDict, total=False):`);
    if (model.description) {
      lines.push(`    """${model.description.replace(/"""/g, "'''")}"""`);
    }
    if (model.properties.length === 0) {
      lines.push('    pass');
    } else {
      for (const prop of model.properties) {
        lines.push(`    ${prop.name}: ${pyType(prop.type)}`);
      }
    }
    lines.push('');
  }
  return lines.join('\n');
}

function renderErrors() {
  return `# Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
from __future__ import annotations
from typing import Any, Optional


class PahVentureApiError(Exception):
    """Raised when the Pah Venture Messaging API returns a non-2xx HTTP status."""

    def __init__(
        self,
        message: str,
        status: int,
        code: str = "api_error",
        request_id: Optional[str] = None,
        details: Any = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status = status
        self.code = code
        self.request_id = request_id
        self.details = details

    def __repr__(self) -> str:
        return (
            f"PahVentureApiError(status={self.status!r}, code={self.code!r}, "
            f"message={self.message!r}, request_id={self.request_id!r})"
        )
`;
}

function renderWebhooks() {
  return `# Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
from __future__ import annotations
import base64
import hashlib
import hmac
import time
from typing import Mapping, Optional, Union


def _get_header(headers: Mapping[str, str], name: str) -> Optional[str]:
    target = name.lower()
    for k, v in headers.items():
        if k.lower() == target:
            return v
    return None


def _decode_standard_secret(secret: str) -> bytes:
    trimmed = secret.strip()
    if trimmed.startswith("whsec_"):
        raw = trimmed[6:]
        if raw:
            if len(raw) % 4 == 0:
                try:
                    decoded = base64.b64decode(raw.encode("ascii"), validate=True)
                    if decoded and base64.b64encode(decoded).decode("ascii") == raw:
                        return decoded
                except Exception:
                    pass
            if "=" not in raw and len(raw) % 4 != 1:
                padded = (raw + "=" * (-len(raw) % 4)).encode("ascii", errors="strict") if raw.isascii() else None
                if padded is not None:
                    try:
                        decoded = base64.b64decode(padded, validate=True)
                        if decoded and base64.b64encode(decoded).decode("ascii").rstrip("=") == raw:
                            return decoded
                    except Exception:
                        pass
                    try:
                        decoded = base64.b64decode(padded, altchars=b"-_", validate=True)
                        if decoded and base64.urlsafe_b64encode(decoded).decode("ascii").rstrip("=") == raw:
                            return decoded
                    except Exception:
                        pass
    return trimmed.encode("utf-8")


def _normalize_bearer_secret(secret: str) -> str:
    trimmed = secret.strip()
    if trimmed.lower().startswith("bearer "):
        return trimmed[7:].strip()
    return trimmed


def verify_webhook_signature(
    payload: Union[str, bytes],
    headers: Mapping[str, str],
    secret: str,
    signature_format: str = "pvm",
    signature_header: Optional[str] = None,
    tolerance_seconds: int = 300,
    now_seconds: Optional[int] = None,
) -> bool:
    """Verify an incoming Pah Venture Messaging webhook signature in constant time.

    Supports all 5 formats: 'pvm', 'stripe', 'standard_webhooks', 'github', and 'bearer'.
    """
    raw_body = payload.encode("utf-8") if isinstance(payload, str) else bytes(payload)
    now = int(time.time()) if now_seconds is None else int(now_seconds)

    if signature_format in ("pvm", "stripe"):
        default_hdr = "stripe-signature" if signature_format == "stripe" else "x-pvm-signature-256"
        header_val = (
            (_get_header(headers, signature_header) if signature_header else None)
            or _get_header(headers, default_hdr)
            or (_get_header(headers, "x-pah-signature-256") if signature_format == "pvm" else None)
        )
        if not header_val:
            return False
        ts: Optional[int] = None
        v1_sigs = []
        for part in header_val.split(","):
            if "=" not in part:
                continue
            k, v = part.split("=", 1)
            k, v = k.strip(), v.strip()
            if k == "t":
                try:
                    ts = int(v)
                except ValueError:
                    return False
            elif k == "v1" and v:
                v1_sigs.append(v)
        if ts is None or not v1_sigs:
            return False
        if abs(now - ts) > tolerance_seconds:
            return False
        signed_payload = f"{ts}.".encode("utf-8") + raw_body
        expected = hmac.new(secret.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()
        return any(hmac.compare_digest(c, expected) for c in v1_sigs)

    if signature_format == "standard_webhooks":
        wh_id = _get_header(headers, "webhook-id")
        wh_ts = _get_header(headers, "webhook-timestamp")
        wh_sig = (
            (_get_header(headers, signature_header) if signature_header else None)
            or _get_header(headers, "webhook-signature")
        )
        if not wh_id or not wh_ts or not wh_sig:
            return False
        try:
            ts = int(wh_ts.strip())
        except ValueError:
            return False
        if abs(now - ts) > tolerance_seconds:
            return False
        key = _decode_standard_secret(secret)
        signed_payload = f"{wh_id}.{ts}.".encode("utf-8") + raw_body
        digest_b64 = base64.b64encode(hmac.new(key, signed_payload, hashlib.sha256).digest()).decode("ascii")
        expected = f"v1,{digest_b64}"
        return any(hmac.compare_digest(c, expected) for c in wh_sig.strip().split())

    if signature_format == "github":
        header_val = (
            (_get_header(headers, signature_header) if signature_header else None)
            or _get_header(headers, "x-hub-signature-256")
        )
        if not header_val:
            return False
        expected = "sha256=" + hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
        return hmac.compare_digest(header_val.strip(), expected)

    if signature_format == "bearer":
        auth = _get_header(headers, "authorization")
        if not auth:
            return False
        expected = f"Bearer {_normalize_bearer_secret(secret)}"
        return hmac.compare_digest(auth.strip(), expected)

    return False
`;
}

function renderPyMethod(op) {
  const args = ['self'];
  for (const p of op.pathParams) {
    args.push(`${pyArgName(p.snakeName)}: ${pyType(p.type)}`);
  }
  if (op.hasBody) {
    const t = op.bodyType.kind === 'ref' ? `Union[${op.bodyType.name}, Dict[str, Any]]` : pyType(op.bodyType);
    if (op.bodyRequired) {
      args.push(`body: ${t}`);
    } else {
      args.push(`body: Optional[${t}] = None`);
    }
  }
  for (const q of op.queryParams) {
    if (q.required) {
      args.push(`${pyArgName(q.snakeName)}: ${pyType(q.type)}`);
    } else {
      args.push(`${pyArgName(q.snakeName)}: Optional[${pyType(q.type)}] = None`);
    }
  }

  let pathExpr = op.path;
  for (const p of op.pathParams) {
    pathExpr = pathExpr.replace(`{${p.name}}`, `{quote(str(${pyArgName(p.snakeName)}), safe='')}`);
  }
  const pathLit = op.pathParams.length > 0 ? `f"${pathExpr}"` : `"${pathExpr}"`;

  const queryLines = [];
  if (op.queryParams.length > 0) {
    queryLines.push('        params: Dict[str, Any] = {}');
    for (const q of op.queryParams) {
      const arg = pyArgName(q.snakeName);
      queryLines.push(`        if ${arg} is not None:`);
      queryLines.push(`            params["${q.name}"] = ${arg}`);
    }
  }

  const ret = pyType(op.responseType);
  const call = op.isBinaryResponse
    ? `return self._transport.request_binary("${op.httpMethod}", ${pathLit}${op.queryParams.length > 0 ? ', params=params' : ''})`
    : `return self._transport.request("${op.httpMethod}", ${pathLit}${op.hasBody ? ', body=body' : ''}${op.queryParams.length > 0 ? ', params=params' : ''})`;

  const lines = [
    `    def ${op.methodSnake}(${args.join(', ')}) -> ${ret}:`,
    ...(op.summary ? [`        """${op.summary.replace(/"""/g, "'''")}"""`] : []),
    ...queryLines,
    `        ${call}`,
  ];
  return lines.join('\n');
}

function renderPyExtras(tag) {
  if (tag === 'Messages') {
    return `
    def send_text(
        self,
        phone_number_id: str,
        to: str,
        body: str,
        preview_url: Optional[bool] = None,
        reply_to_wamid: Optional[str] = None,
        recipient: Optional[str] = None,
    ) -> SendMessageResponse:
        """Convenience helper: send a WhatsApp text message."""
        text_obj: Dict[str, Any] = {"body": body}
        if preview_url is not None:
            text_obj["preview_url"] = preview_url
        payload: Dict[str, Any] = {"to": to, "type": "text", "text": text_obj}
        if reply_to_wamid:
            payload["reply_to_wamid"] = reply_to_wamid
        if recipient:
            payload["recipient"] = recipient
        return self.send(phone_number_id, payload)

    def send_template(
        self,
        phone_number_id: str,
        to: str,
        template: Dict[str, Any],
    ) -> SendMessageResponse:
        """Convenience helper: send an approved WhatsApp template message."""
        return self.send(phone_number_id, {"to": to, "type": "template", "template": template})

    def send_media(
        self,
        phone_number_id: str,
        to: str,
        kind: str,
        attachment: Union[MediaAttachmentRef, Dict[str, Any]],
    ) -> SendMessageResponse:
        """Convenience helper: send an image, video, audio, document, or sticker."""
        return self.send(phone_number_id, {"to": to, "type": kind, kind: attachment})

    def send_sticker(
        self,
        phone_number_id: str,
        to: str,
        attachment: Union[MediaAttachmentRef, Dict[str, Any]],
    ) -> SendMessageResponse:
        """Convenience helper: send a 512x512 WebP sticker."""
        return self.send_media(phone_number_id, to, "sticker", attachment)

    def send_reaction(
        self,
        phone_number_id: str,
        to: str,
        message_id: str,
        emoji: str,
    ) -> SendMessageResponse:
        """Convenience helper: react to an existing message with an emoji."""
        return self.send(
            phone_number_id,
            {"to": to, "type": "reaction", "reaction": {"message_id": message_id, "emoji": emoji}},
        )`;
  }

  if (tag === 'Media') {
    return `
    def upload_file(
        self,
        data: bytes,
        file_name: str,
        mime_type: str,
        kind: str,
        phone_number_id: Optional[str] = None,
        upload_target: str = "auto",
    ) -> FinalizedMediaResponse:
        """High-level 3-step media upload: prepare -> PUT bytes -> finalize with SHA-256 verification."""
        sha256_hex = hashlib.sha256(data).hexdigest()
        req: Dict[str, Any] = {
            "file_name": file_name,
            "mime_type": mime_type,
            "size": len(data),
            "kind": kind,
            "sha256": sha256_hex,
            "upload_target": upload_target,
        }
        if phone_number_id:
            req["phone_number_id"] = phone_number_id
        prepared = self.prepare_upload(req)
        upload_url = prepared.get("upload_url")
        upload_id = prepared.get("upload_id")
        if not upload_url or not upload_id:
            raise PahVentureApiError("Invalid prepare_upload response", 500, "invalid_upload_session")
        headers = dict(prepared.get("headers") or {})
        if not any(k.lower() == "content-type" for k in headers):
            headers["Content-Type"] = mime_type
        self._transport.upload_raw(upload_url, prepared.get("method") or "PUT", data, headers)
        return self.finalize_upload(upload_id)`;
  }

  if (tag === 'Webhooks') {
    return `
    def verify_signature(
        self,
        payload: Union[str, bytes],
        headers: Mapping[str, str],
        secret: str,
        signature_format: str = "pvm",
        signature_header: Optional[str] = None,
        tolerance_seconds: int = 300,
        now_seconds: Optional[int] = None,
    ) -> bool:
        """Verify an incoming webhook request signature in constant time."""
        return verify_webhook_signature(
            payload=payload,
            headers=headers,
            secret=secret,
            signature_format=signature_format,
            signature_header=signature_header,
            tolerance_seconds=tolerance_seconds,
            now_seconds=now_seconds,
        )`;
  }

  return '';
}

function renderClient(ir) {
  const modelImports = ir.models.map((m) => m.name).join(',\n    ');
  const resourceClasses = ir.resources
    .map((res) => {
      const methods = res.operations.map(renderPyMethod).join('\n\n');
      const extras = renderPyExtras(res.tag);
      return `class ${res.pascalName}Resource:
    def __init__(self, transport: _HttpTransport) -> None:
        self._transport = transport

${methods}${extras}`;
    })
    .join('\n\n\n');

  const initLines = ir.resources
    .map((res) => `        self.${res.snakeName} = ${res.pascalName}Resource(self._transport)`)
    .join('\n');

  return `# Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
from __future__ import annotations
import hashlib
import json
from typing import Any, Dict, List, Mapping, Optional, Union
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from .errors import PahVentureApiError
from .models import (
    ${modelImports},
)
from .webhooks import verify_webhook_signature

DEFAULT_BASE_URL = ${JSON.stringify(ir.baseUrl)}


class _HttpTransport:
    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: str = DEFAULT_BASE_URL,
        timeout: float = 30.0,
        headers: Optional[Dict[str, str]] = None,
    ) -> None:
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.default_headers = dict(headers or {})

    def _build_url(self, path: str, params: Optional[Dict[str, Any]] = None) -> str:
        url = f"{self.base_url}{path}"
        if params:
            clean = {
                k: ("true" if v else "false") if isinstance(v, bool) else str(v)
                for k, v in params.items()
                if v is not None
            }
            if clean:
                url = f"{url}?{urlencode(clean)}"
        return url

    def _build_headers(self, has_json_body: bool) -> Dict[str, str]:
        hdrs = {
            "Accept": "application/json",
            "User-Agent": "pahventure-messaging-python/${ir.version}",
            **self.default_headers,
        }
        if self.api_key and not any(k.lower() == "authorization" for k in hdrs):
            hdrs["Authorization"] = f"Bearer {self.api_key}"
        if has_json_body:
            hdrs["Content-Type"] = "application/json"
        return hdrs

    def _parse_http_error(self, err: HTTPError, default_code: Optional[str] = None) -> PahVentureApiError:
        raw = err.read().decode("utf-8", errors="replace")
        parsed: Any = None
        try:
            parsed = json.loads(raw) if raw else {}
        except Exception:
            parsed = raw
        hdr_req_id = err.headers.get("x-request-id") if err.headers else None
        fallback_code = default_code or f"http_{err.code}"
        if isinstance(parsed, dict):
            msg = str(parsed.get("message") or parsed.get("error") or f"HTTP {err.code}")
            code = str(parsed.get("error") or fallback_code)
            req_id = parsed.get("request_id") or hdr_req_id
        else:
            msg = str(parsed or f"HTTP {err.code}")
            code = fallback_code
            req_id = hdr_req_id
        return PahVentureApiError(msg, err.code, code, req_id, parsed)

    def request(
        self,
        method: str,
        path: str,
        body: Any = None,
        params: Optional[Dict[str, Any]] = None,
    ) -> Any:
        url = self._build_url(path, params)
        data = json.dumps(body).encode("utf-8") if body is not None else None
        req = Request(url, data=data, headers=self._build_headers(body is not None), method=method)
        try:
            with urlopen(req, timeout=self.timeout) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw) if raw else {}
        except HTTPError as err:
            raise self._parse_http_error(err) from None
        except URLError as err:
            raise PahVentureApiError(f"Network error: {err.reason}", 0, "network_error") from None

    def request_binary(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
    ) -> bytes:
        url = self._build_url(path, params)
        hdrs = self._build_headers(False)
        hdrs["Accept"] = "*/*"
        if not any(k.lower() == "user-agent" for k in hdrs):
            hdrs["User-Agent"] = "pahventure-messaging-python/${ir.version}"
        req = Request(url, headers=hdrs, method=method)
        try:
            with urlopen(req, timeout=self.timeout) as resp:
                return resp.read()
        except HTTPError as err:
            raise self._parse_http_error(err) from None
        except URLError as err:
            raise PahVentureApiError(f"Network error: {err.reason}", 0, "network_error") from None

    def upload_raw(self, url: str, method: str, data: bytes, headers: Dict[str, str]) -> None:
        hdrs = dict(headers)
        if not any(k.lower() == "user-agent" for k in hdrs):
            hdrs["User-Agent"] = "pahventure-messaging-python/${ir.version}"
        req = Request(url, data=data, headers=hdrs, method=method)
        try:
            with urlopen(req, timeout=self.timeout) as resp:
                resp.read()
        except HTTPError as err:
            raise self._parse_http_error(err, default_code="media_upload_failed") from None
        except URLError as err:
            raise PahVentureApiError(f"Network error: {err.reason}", 0, "network_error") from None


${resourceClasses}


class PahVentureClient:
    """Official Python client for Pah Venture Messaging (WhatsApp Business API)."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: str = DEFAULT_BASE_URL,
        timeout: float = 30.0,
        headers: Optional[Dict[str, str]] = None,
    ) -> None:
        self._transport = _HttpTransport(
            api_key=api_key,
            base_url=base_url,
            timeout=timeout,
            headers=headers,
        )
${initLines}
`;
}

function renderInit() {
  return `# Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
from .client import DEFAULT_BASE_URL, PahVentureClient
from .errors import PahVentureApiError
from .webhooks import verify_webhook_signature

__all__ = [
    "DEFAULT_BASE_URL",
    "PahVentureClient",
    "PahVentureApiError",
    "verify_webhook_signature",
]
`;
}

function renderPyproject(ir) {
  return `[build-system]
requires = ["setuptools>=61.0"]
build-backend = "setuptools.build_meta"

[project]
name = "pahventure-messaging"
version = "${ir.version}"
description = "Official zero-dependency Python SDK for Pah Venture Messaging (WhatsApp Business API)"
readme = "README.md"
license = { text = "MIT" }
requires-python = ">=3.9"
authors = [{ name = "Pah Venture US, LLC", email = "hola@pahventure.com" }]
dependencies = []

[project.urls]
Homepage = "https://messaging.pahventure.com/en/developers/"
Repository = "https://github.com/PahVenture/messaging-sdks"

[tool.setuptools.packages.find]
include = ["pahventure_messaging*"]
`;
}

function renderTest() {
  return `import base64
import hashlib
import hmac
import json
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from unittest.mock import patch
from urllib.error import URLError

from pahventure_messaging import (
    PahVentureApiError,
    PahVentureClient,
    verify_webhook_signature,
)


class _MockServer:
    def __init__(self, handler_cls):
        self.server = HTTPServer(("127.0.0.1", 0), handler_cls)
        self.port = self.server.server_port
        self.base_url = f"http://127.0.0.1:{self.port}"
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)

    def __enter__(self):
        self.thread.start()
        return self

    def __exit__(self, *_):
        self.server.shutdown()
        self.server.server_close()


class PahVentureClientTests(unittest.TestCase):
    def test_send_text_and_auth_header(self):
        captured = {}

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self):
                length = int(self.headers.get("Content-Length", "0"))
                captured["auth"] = self.headers.get("Authorization")
                captured["path"] = self.path
                captured["body"] = json.loads(self.rfile.read(length).decode("utf-8"))
                resp = json.dumps({"message_id": "msg_1", "wamid": "wamid.py1", "cursor_seq": 7}).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(resp)

            def log_message(self, *_):
                pass

        with _MockServer(Handler) as srv:
            client = PahVentureClient(api_key="pvm_py_key", base_url=srv.base_url)
            res = client.messages.send_text("999001", "573001234567", "Hola Python")
            self.assertEqual(captured["auth"], "Bearer pvm_py_key")
            self.assertEqual(captured["path"], "/v1/lines/999001/messages")
            self.assertEqual(captured["body"]["text"]["body"], "Hola Python")
            self.assertEqual(res["wamid"], "wamid.py1")

    def test_upload_file_3_step(self):
        uploaded = {}

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self):
                length = int(self.headers.get("Content-Length", "0"))
                _ = self.rfile.read(length)
                if self.path == "/v1/media/uploads/prepare":
                    port = self.server.server_port
                    payload = json.dumps({
                        "upload_id": "upl_py1",
                        "method": "PUT",
                        "upload_url": f"http://127.0.0.1:{port}/put/upl_py1",
                        "headers": {"Content-Type": "image/webp"},
                    }).encode()
                    self.send_response(201)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(payload)
                elif self.path == "/v1/media/uploads/upl_py1/finalize":
                    payload = json.dumps({"ok": True, "file_id": "fil_py1", "upload_id": "upl_py1"}).encode()
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(payload)

            def do_PUT(self):
                length = int(self.headers.get("Content-Length", "0"))
                uploaded["bytes"] = self.rfile.read(length)
                uploaded["user_agent"] = self.headers.get("User-Agent")
                self.send_response(200)
                self.end_headers()

            def log_message(self, *_):
                pass

        with _MockServer(Handler) as srv:
            client = PahVentureClient(api_key="pvm_py_key", base_url=srv.base_url)
            res = client.media.upload_file(b"RIFFwebp", "sticker.webp", "image/webp", "sticker")
            self.assertEqual(res["file_id"], "fil_py1")
            self.assertEqual(uploaded["bytes"], b"RIFFwebp")
            self.assertTrue((uploaded.get("user_agent") or "").startswith("pahventure-messaging-python/"))

    def test_api_error_raised(self):
        class Handler(BaseHTTPRequestHandler):
            def do_GET(self):
                payload = json.dumps({"error": "forbidden", "message": "Missing scope", "request_id": "req_7"}).encode()
                self.send_response(403)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(payload)

            def log_message(self, *_):
                pass

        with _MockServer(Handler) as srv:
            client = PahVentureClient(api_key="pvm_bad", base_url=srv.base_url)
            with self.assertRaises(PahVentureApiError) as ctx:
                client.lines.list()
            self.assertEqual(ctx.exception.status, 403)
            self.assertEqual(ctx.exception.code, "forbidden")
            self.assertEqual(ctx.exception.request_id, "req_7")

    def test_verify_all_webhook_formats(self):
        payload = '{"event":"message.inbound"}'
        now = 1770000000
        raw_test_key = b"pvm-unit-test-signing-key"
        secret = "whsec_" + base64.b64encode(raw_test_key).decode()

        pvm_hex = hmac.new(secret.encode(), f"{now}.{payload}".encode(), hashlib.sha256).hexdigest()
        self.assertTrue(
            verify_webhook_signature(
                payload, {"X-PVM-Signature-256": f"t={now},v1={pvm_hex}"}, secret, "pvm", now_seconds=now
            )
        )
        self.assertFalse(
            verify_webhook_signature(
                payload, {"X-PVM-Signature-256": f"t={now},v1={pvm_hex}"}, secret, "pvm", now_seconds=now + 900
            )
        )
        self.assertTrue(
            verify_webhook_signature(
                payload, {"Stripe-Signature": f"t={now},v1={pvm_hex}"}, secret, "stripe", now_seconds=now
            )
        )

        std_key = base64.b64decode(secret[6:])
        std_b64 = base64.b64encode(
            hmac.new(std_key, f"dlv_1.{now}.{payload}".encode(), hashlib.sha256).digest()
        ).decode()
        self.assertTrue(
            verify_webhook_signature(
                payload,
                {"webhook-id": "dlv_1", "webhook-timestamp": str(now), "webhook-signature": f"v1,{std_b64}"},
                secret,
                "standard_webhooks",
                now_seconds=now,
            )
        )

        url_safe_key = bytes([0xFB, 0xFF, 0xBF, 0xFE, 0x3E, 0x7F, 0x01, 0x02, 0x03, 0x04])
        url_safe_secret = "whsec" + "_" + base64.urlsafe_b64encode(url_safe_key).decode().rstrip("=")
        std_nopad_secret = "whsec" + "_" + base64.b64encode(url_safe_key).decode().rstrip("=")
        url_b64 = base64.b64encode(
            hmac.new(url_safe_key, f"dlv_2.{now}.{payload}".encode(), hashlib.sha256).digest()
        ).decode()
        url_hdrs = {"webhook-id": "dlv_2", "webhook-timestamp": str(now), "webhook-signature": f"v1,{url_b64}"}
        self.assertTrue(verify_webhook_signature(payload, url_hdrs, url_safe_secret, "standard_webhooks", now_seconds=now))
        self.assertTrue(verify_webhook_signature(payload, url_hdrs, std_nopad_secret, "standard_webhooks", now_seconds=now))

        invalid_secret = "whsec" + "_" + "not!valid-base64"
        raw_b64 = base64.b64encode(
            hmac.new(invalid_secret.encode(), f"dlv_3.{now}.{payload}".encode(), hashlib.sha256).digest()
        ).decode()
        self.assertTrue(
            verify_webhook_signature(
                payload,
                {"webhook-id": "dlv_3", "webhook-timestamp": str(now), "webhook-signature": f"v1,{raw_b64}"},
                invalid_secret,
                "standard_webhooks",
                now_seconds=now,
            )
        )

        gh_hex = hmac.new(secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
        self.assertTrue(
            verify_webhook_signature(payload, {"X-Hub-Signature-256": f"sha256={gh_hex}"}, secret, "github")
        )
        self.assertTrue(
            verify_webhook_signature(payload, {"Authorization": "Bearer tok_123"}, "tok_123", "bearer")
        )

    def test_bool_query_and_binary_errors_and_urlerror(self):
        client = PahVentureClient(api_key="pvm_py_key", base_url="http://127.0.0.1:9")
        built = client._transport._build_url("/v1/items", {"active": True, "archived": False, "limit": 10})
        self.assertIn("active=true", built)
        self.assertIn("archived=false", built)
        self.assertIn("limit=10", built)

        class Handler(BaseHTTPRequestHandler):
            def do_GET(self):
                payload = json.dumps({"error": "not_found", "message": "Missing file", "request_id": "req_bin"}).encode()
                self.send_response(404)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(payload)

            def log_message(self, *_):
                pass

        with _MockServer(Handler) as srv:
            c = PahVentureClient(api_key="pvm_py_key", base_url=srv.base_url)
            with self.assertRaises(PahVentureApiError) as ctx:
                c.media.download("fil_missing")
            self.assertEqual(ctx.exception.status, 404)
            self.assertEqual(ctx.exception.code, "not_found")
            self.assertEqual(ctx.exception.message, "Missing file")
            self.assertEqual(ctx.exception.request_id, "req_bin")

        with patch("pahventure_messaging.client.urlopen", side_effect=URLError("offline")):
            with self.assertRaises(PahVentureApiError) as b_ctx:
                client.media.download("fil_1")
            self.assertEqual(b_ctx.exception.code, "network_error")
            with self.assertRaises(PahVentureApiError) as u_ctx:
                client._transport.upload_raw("http://127.0.0.1:9/put", "PUT", b"abc", {})
            self.assertEqual(u_ctx.exception.code, "network_error")


if __name__ == "__main__":
    unittest.main()
`;
}

function renderReadme(ir) {
  return `# Pah Venture Messaging — Python SDK

Official, zero-dependency Python 3.9+ client generated from the [Pah Venture Messaging OpenAPI 3.1 specification](${ir.baseUrl}/v1/openapi.json).

- **Zero external runtime dependencies** (uses Python standard library only)
- **Complete \`TypedDict\` models** for every request and response
- **Built-in 3-step media uploader** (\`client.media.upload_file\`) with SHA-256 verification
- **Constant-time webhook signature verification** for all 5 formats (\`pvm\`, \`stripe\`, \`standard_webhooks\`, \`github\`, \`bearer\`)

## Installation

\`\`\`bash
pip install "git+https://github.com/PahVenture/messaging-sdks.git#subdirectory=python"
\`\`\`

## Quickstart

\`\`\`python
import os
from pahventure_messaging import PahVentureClient, verify_webhook_signature

client = PahVentureClient(api_key=os.environ["PVM_API_KEY"])

# 1. List connected WhatsApp Business lines
lines = client.lines.list()["lines"]
phone_number_id = lines[0]["phone_number_id"]

# 2. Send a text message
sent = client.messages.send_text(phone_number_id, "573001234567", "Hello from Python!")
print("Sent WAMID:", sent["wamid"])

# 3. Upload and send a WebP sticker
with open("welcome.webp", "rb") as f:
    uploaded = client.media.upload_file(f.read(), "welcome.webp", "image/webp", "sticker", phone_number_id)
client.messages.send_sticker(phone_number_id, "573001234567", {"file_id": uploaded["file_id"]})

# 4. Verify incoming webhooks
is_valid = verify_webhook_signature(raw_body, request.headers, os.environ["PVM_WEBHOOK_SECRET"], "pvm")
\`\`\`

## Resources Included

${ir.resources.map((r) => `- \`client.${r.snakeName}\` — ${r.operations.map((o) => `\`${o.methodSnake}()\``).join(', ')}`).join('\n')}

## Documentation

Full Developer Docs: ${ir.baseUrl}/en/developers/
`;
}

export function generatePythonSdk(ir, outDir) {
  const dir = join(outDir, 'python');
  writeText(dir, 'pyproject.toml', renderPyproject(ir));
  writeText(dir, 'pahventure_messaging/__init__.py', renderInit());
  writeText(dir, 'pahventure_messaging/errors.py', renderErrors());
  writeText(dir, 'pahventure_messaging/models.py', renderModels(ir));
  writeText(dir, 'pahventure_messaging/webhooks.py', renderWebhooks());
  writeText(dir, 'pahventure_messaging/client.py', renderClient(ir));
  writeText(dir, 'tests/test_client.py', renderTest());
  writeText(dir, 'README.md', renderReadme(ir));
  return { language: 'python', dir };
}
