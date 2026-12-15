# Code generated from OpenAPI 3.1 specification by scripts/sdks/generate-sdks.mjs. DO NOT EDIT.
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
