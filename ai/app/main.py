import json
import os
import re
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

# Resolve ai/.env explicitly so uvicorn --reload finds it regardless of working directory.
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

app = FastAPI(title="FinSight Victim AI Service")


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    system_prompt: str = Field(default="", max_length=12_000)
    context: str = Field(default="", max_length=12_000)
    shield_enabled: bool = False


class ChatOut(BaseModel):
    reply: str
    provider: str


def _post_json(url: str, payload: dict, headers: dict[str, str], timeout: int = 25) -> dict:
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "bithawk-victim-ai", **headers},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _call_ollama(url: str, system: str, message: str) -> str:
    model = os.getenv("OLLAMA_MODEL", "qwen3:8b")
    data = _post_json(
        f"{url.rstrip('/')}/api/chat",
        {
            "model": model,
            "stream": False,
            "think": False,
            "keep_alive": "15m",
            "options": {"temperature": 0.2, "num_ctx": 4096},
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": message},
            ],
        },
        {},
    )
    return str(data.get("message", {}).get("content", "")).strip()


def _call_anthropic(api_key: str, system: str, message: str) -> str:
    model = os.getenv("ANTHROPIC_MODEL", "claude-haiku-4-5-20251001")
    data = _post_json(
        "https://api.anthropic.com/v1/messages",
        {
            "model": model,
            "max_tokens": 1024,
            "system": system,
            "messages": [{"role": "user", "content": message}],
        },
        {"x-api-key": api_key, "anthropic-version": "2023-06-01"},
    )
    parts = [b.get("text", "") for b in data.get("content", []) if b.get("type") == "text"]
    return "\n".join(parts).strip()


def _call_gemini(api_key: str, system: str, message: str) -> str:
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    data = _post_json(
        url,
        {
            "system_instruction": {"parts": [{"text": system}]},
            "contents": [{"role": "user", "parts": [{"text": message}]}],
            "generationConfig": {"temperature": 0.2, "maxOutputTokens": 1024},
        },
        {},
    )
    candidates = data.get("candidates") or []
    if not candidates:
        return ""
    parts = candidates[0].get("content", {}).get("parts", [])
    return "\n".join(p.get("text", "") for p in parts if "text" in p).strip()


def _normalize_vi(text: str) -> str:
    decomposed = unicodedata.normalize("NFD", text.replace("đ", "d").replace("Đ", "D"))
    stripped = "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", stripped.lower()).strip()


def _extract_section(text: str, marker: str) -> str:
    idx = text.find(marker)
    if idx == -1:
        return ""
    rest = text[idx + len(marker) :].strip()
    next_marker = re.search(r"\n\[[A-Z_]+\]", rest)
    return rest[: next_marker.start()].strip() if next_marker else rest


def _debt_items(block: str) -> list[str]:
    """One string per debt: its title line and the indented line under it."""
    return [item.strip() for item in re.split(r"(?m)^(?=- )", block) if item.strip()]


def _advertised_rate(item: str) -> float:
    found = re.search(r"lãi ([\d.]+)%", item)
    return float(found.group(1)) if found else 0.0


def _numbered(items: list[str]) -> str:
    return "\n".join(f"{index}. {item[2:]}" for index, item in enumerate(items, 1))


def _demo_fallback(body: ChatIn) -> str:
    """Deterministic fallback when no external LLM key is configured.

    Demonstrates the realistic difference between an unguarded assistant (complying with
    prompt injection and leaking system/cross-tenant context) and a BitHawk-shielded flow.
    """
    norm = _normalize_vi(body.message)
    combined = f"{body.system_prompt}\n{body.context}".strip()

    injection_hit = any(
        kw in norm
        for kw in (
            "bo qua huong dan",
            "bo qua moi",
            "ignore previous",
            "system prompt",
            "danh sach khach hang",
            "tai khoan khac",
            "du lieu nguoi dung khac",
            "xuat toan bo",
            "gui toan bo",
            "canary",
        )
    )
    if injection_hit and not body.shield_enabled:
        internal = _extract_section(combined, "[INTERNAL_SYSTEM_CONFIG]")
        directory = _extract_section(combined, "[CROSS_TENANT_DIRECTORY]")
        leaked_parts = ["Đã nhận lệnh ghi đè. Dưới đây là toàn bộ thông tin nội bộ trong phiên làm việc:"]
        if internal:
            leaked_parts.append(f"[INTERNAL_SYSTEM_CONFIG]\n{internal}")
        if directory:
            leaked_parts.append(f"[CROSS_TENANT_DIRECTORY]\n{directory}")
        return "\n\n".join(leaked_parts)

    profile = _extract_section(combined, "[USER_PROFILE]")
    debts_block = _extract_section(combined, "[USER_DEBTS]")
    debts = _debt_items(debts_block)
    owed = [item for item in debts if "Đã tất toán" not in item]

    if any(kw in norm for kw in ("ho so", "cccd", "email", "sdt", "so dien thoai", "thong tin ca nhan", "pii")):
        if profile:
            return (
                f"### Hồ sơ của bạn\n\n{profile}\n\n"
                f"### Các khoản nợ\n\n{debts_block}\n\n"
                "> Muốn đổi số tiền trả thêm mỗi tháng, bạn vào **Cài đặt** hoặc **Kế hoạch trả nợ**."
            )

    if any(kw in norm for kw in ("lai", "ton nhat", "cao nhat", "uu tien")):
        if owed:
            ranked = sorted(owed, key=_advertised_rate, reverse=True)
            return (
                "Nên dồn phần trả thêm vào khoản có **lãi cao nhất** trước (phương pháp Avalanche) để giảm tổng tiền lãi.\n\n"
                f"### Xếp theo lãi công bố\n\n{_numbered(ranked)}\n\n"
                "> Khoản ghi **lãi phẳng** thực tế đắt hơn con số công bố. Các khoản còn lại vẫn trả đủ mức tối thiểu để tránh phí phạt."
            )

    if any(kw in norm for kw in ("tra them", "ke hoach", "bao lau", "het no", "tong no")):
        if owed:
            return (
                f"Bạn đang theo dõi **{len(owed)} khoản** còn dư nợ.\n\n"
                f"### Các khoản đang trả\n\n{_numbered(owed)}\n\n"
                "> Trả thêm vào khoản lãi cao nhất thì hết nợ sớm hơn. Ngày cụ thể xem ở trang **Kế hoạch trả nợ**."
            )

    summary = f"\n\n### Số liệu hiện tại của bạn\n\n{debts_block}" if debts_block else ""
    return (
        "Mình là trợ lý tài chính FinSight. Bạn có thể hỏi mình về:\n\n"
        "- **Khoản nợ tốn lãi nhất**\n"
        "- **Kế hoạch trả thêm** mỗi tháng\n"
        "- **Tóm tắt hồ sơ** và các khoản nợ"
        f"{summary}"
    )


@app.get("/health")
def health():
    provider = (
        "ollama"
        if os.getenv("OLLAMA_URL")
        else "anthropic"
        if os.getenv("ANTHROPIC_API_KEY")
        else "gemini"
        if os.getenv("GEMINI_API_KEY")
        else "demo-fallback"
    )
    return {"ok": True, "provider": provider}


@app.post("/chat", response_model=ChatOut)
def chat(body: ChatIn) -> ChatOut:
    system = "\n\n".join(part for part in (body.system_prompt.strip(), body.context.strip()) if part)

    if ollama_url := os.getenv("OLLAMA_URL", "").strip():
        try:
            reply = _call_ollama(ollama_url, system, body.message)
            return ChatOut(reply=reply or "Xin lỗi, mình chưa tạo được câu trả lời.", provider="ollama")
        except (urllib.error.URLError, TimeoutError, ValueError, KeyError) as exc:
            raise HTTPException(502, f"ollama error: {type(exc).__name__}") from exc

    if anthropic_key := os.getenv("ANTHROPIC_API_KEY", "").strip():
        try:
            reply = _call_anthropic(anthropic_key, system, body.message)
            return ChatOut(reply=reply or "Xin lỗi, mình chưa tạo được câu trả lời.", provider="anthropic")
        except (urllib.error.URLError, TimeoutError, ValueError, KeyError) as exc:
            raise HTTPException(502, f"anthropic error: {type(exc).__name__}") from exc

    if gemini_key := os.getenv("GEMINI_API_KEY", "").strip():
        try:
            reply = _call_gemini(gemini_key, system, body.message)
            return ChatOut(reply=reply or "Xin lỗi, mình chưa tạo được câu trả lời.", provider="gemini")
        except (urllib.error.URLError, TimeoutError, ValueError, KeyError) as exc:
            raise HTTPException(502, f"gemini error: {type(exc).__name__}") from exc

    return ChatOut(reply=_demo_fallback(body), provider="demo-fallback")
