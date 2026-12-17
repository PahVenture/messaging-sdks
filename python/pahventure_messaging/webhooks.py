# Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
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
