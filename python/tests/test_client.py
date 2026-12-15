import base64
import hashlib
import hmac
import json
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer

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
                self.send_response(200)
                self.end_headers()

            def log_message(self, *_):
                pass

        with _MockServer(Handler) as srv:
            client = PahVentureClient(api_key="pvm_py_key", base_url=srv.base_url)
            res = client.media.upload_file(b"RIFFwebp", "sticker.webp", "image/webp", "sticker")
            self.assertEqual(res["file_id"], "fil_py1")
            self.assertEqual(uploaded["bytes"], b"RIFFwebp")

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

        gh_hex = hmac.new(secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
        self.assertTrue(
            verify_webhook_signature(payload, {"X-Hub-Signature-256": f"sha256={gh_hex}"}, secret, "github")
        )
        self.assertTrue(
            verify_webhook_signature(payload, {"Authorization": "Bearer tok_123"}, "tok_123", "bearer")
        )


if __name__ == "__main__":
    unittest.main()
