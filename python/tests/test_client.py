import base64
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
