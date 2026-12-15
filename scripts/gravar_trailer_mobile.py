"""
Gera um vídeo trailer Full HD em proporção vertical de celular (9:16 - 1080x1920)
explorando a landing page da Horizonte Veículos do início ao fim,
capturando frames Retina reais via CDP Page.startScreencast e renderizando em H.264.

Uso:
    python gravar_trailer_mobile.py
"""

import base64
from pathlib import Path
import shutil
import subprocess
import time
from playwright.sync_api import sync_playwright


URL = "http://localhost:5174/"
PROJECT_ROOT = Path(__file__).resolve().parent.parent
TEMP_DIR = Path(
    r"C:\Users\breno\.gemini\antigravity\brain\58ec3a6f-7b5a-41bb-80e1-1767ff6ab08a\scratch\trailer_frames"
)
OUTPUT_MP4 = PROJECT_ROOT / "horizonte_veiculos_trailer_mobile.mp4"

# 432x768 CSS px com DPR 2.5 => exatamente 1080x1920 pixels reais (9:16 Full HD Vertical)
VIEWPORT = {"width": 432, "height": 768}
DPR = 2.5


def smooth_scroll_to(page, target_y: int, duration_ms: int) -> None:
    """Executa rolagem contínua com easing cúbico via requestAnimationFrame."""
    page.evaluate(
        """
        ({ targetY, durationMs }) => new Promise((resolve) => {
            const startY = window.scrollY;
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const clampedTarget = Math.min(Math.max(0, targetY), maxScroll);
            const diff = clampedTarget - startY;
            if (Math.abs(diff) < 2 || durationMs <= 0) {
                window.scrollTo(0, clampedTarget);
                resolve();
                return;
            }
            const startTime = performance.now();
            const easeInOutCubic = (t) =>
                t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

            const prevBehavior = document.documentElement.style.scrollBehavior;
            document.documentElement.style.scrollBehavior = 'auto';

            function step(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / durationMs, 1);
                const eased = easeInOutCubic(progress);
                window.scrollTo(0, startY + diff * eased);
                if (progress < 1) {
                    requestAnimationFrame(step);
                } else {
                    document.documentElement.style.scrollBehavior = prevBehavior;
                    resolve();
                }
            }
            requestAnimationFrame(step);
        })
        """,
        {"targetY": target_y, "durationMs": duration_ms},
    )


def pump_sleep(page, seconds: float) -> None:
    """Mantém o loop de eventos do Playwright ativo enquanto espera o tempo real."""
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        remaining_ms = max(10, min(40, int((deadline - time.monotonic()) * 1000)))
        page.wait_for_timeout(remaining_ms)


def get_section_y(page, selector: str, offset: int = -72) -> int:
    """Calcula a posição Y de uma seção respeitando a navbar fixa."""
    y = page.evaluate(
        """
        ({ selector, offset }) => {
            const el = document.querySelector(selector);
            if (!el) return 0;
            const top = el.getBoundingClientRect().top + window.scrollY + offset;
            return Math.max(0, Math.round(top));
        }
        """,
        {"selector": selector, "offset": offset},
    )
    return int(y)


def find_ffmpeg() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    winget_ffmpeg = Path(
        r"C:\Users\breno\AppData\Local\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe"
    )
    if winget_ffmpeg.exists():
        return str(winget_ffmpeg)
    raise FileNotFoundError("ffmpeg não encontrado no sistema.")


def record_trailer() -> Path:
    if TEMP_DIR.exists():
        shutil.rmtree(TEMP_DIR)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)

    frames: list[tuple[Path, float]] = []

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            headless=True,
            args=["--disable-gpu-vsync"],
        )
        context = browser.new_context(
            viewport=VIEWPORT,
            device_scale_factor=DPR,
            is_mobile=True,
            has_touch=True,
            locale="pt-BR",
        )
        page = context.new_page()

        page.add_init_script("localStorage.setItem('horizonte_theme', 'light');")
        page.goto(URL, wait_until="networkidle")
        page.wait_for_selector(".hero .word-horizonte", state="visible")
        # Aguarda fontes e cena assentarem antes de iniciar o screencast
        pump_sleep(page, 1.0)

        cdp = context.new_cdp_session(page)

        def on_frame(event):
            idx = len(frames)
            frame_path = TEMP_DIR / f"frame_{idx:05d}.jpg"
            frame_bytes = base64.b64decode(event["data"])
            frame_path.write_bytes(frame_bytes)
            ts = float(event.get("metadata", {}).get("timestamp") or time.monotonic())
            frames.append((frame_path, ts))
            cdp.send("Page.screencastFrameAck", {"sessionId": event["sessionId"]})

        cdp.on("Page.screencastFrame", on_frame)
        cdp.send(
            "Page.startScreencast",
            {
                "format": "jpeg",
                "quality": 93,
                "maxWidth": 1080,
                "maxHeight": 1920,
                "everyNthFrame": 1,
            },
        )

        # 1. Abertura no Topo — Tema Claro (amanhecer, carros e aviões)
        pump_sleep(page, 2.2)

        # 2. Alterna para Tema Escuro (giro Sol -> Lua, estrelas, logo luminosa, faróis e faixas)
        page.click(".theme-toggle")
        pump_sleep(page, 2.8)

        # 3. Rolagem suave até Categorias (mostrando o eclipse solar na montanha central)
        cat_y = get_section_y(page, "#categorias", offset=-68)
        smooth_scroll_to(page, cat_y, 2100)
        pump_sleep(page, 1.1)

        # 4. Rolagem suave até Estoque & Filtros + Cards de Veículos no Tema Escuro
        estoque_y = get_section_y(page, "#estoque", offset=-70)
        smooth_scroll_to(page, estoque_y, 1900)
        pump_sleep(page, 1.0)

        smooth_scroll_to(page, estoque_y + 520, 2100)
        pump_sleep(page, 0.8)

        # 5. Alterna de volta para o Tema Claro enquanto desliza para Experiência de Compra
        exp_y = get_section_y(page, "#diferenciais", offset=-70)
        smooth_scroll_to(page, exp_y, 1900)
        pump_sleep(page, 0.5)
        page.click(".theme-toggle")
        pump_sleep(page, 1.6)

        # 6. Segue suavemente até o Consultor Virtual de IA no Tema Claro
        ia_y = get_section_y(page, "#consultor-ia", offset=-70)
        smooth_scroll_to(page, ia_y, 1900)
        pump_sleep(page, 1.3)

        # 7. Finaliza no Banner de Visita + Rodapé Horizonte até o final da página
        max_y = page.evaluate(
            "() => Math.max(0, document.documentElement.scrollHeight - window.innerHeight)"
        )
        smooth_scroll_to(page, int(max_y), 2200)
        pump_sleep(page, 1.8)

        cdp.send("Page.stopScreencast")
        context.close()
        browser.close()

    if len(frames) < 10:
        raise RuntimeError(f"Poucos frames capturados ({len(frames)}).")

    # Gera arquivo concat com as durações reais entre frames para velocidade 1:1 fiel
    concat_file = TEMP_DIR / "frames.txt"
    lines: list[str] = []
    for i, (fpath, ts) in enumerate(frames):
        if i + 1 < len(frames):
            dur = max(0.016, min(0.5, frames[i + 1][1] - ts))
        else:
            dur = 0.08
        posix_path = str(fpath).replace("\\", "/")
        lines.append(f"file '{posix_path}'")
        lines.append(f"duration {dur:.4f}")
    lines.append(f"file '{str(frames[-1][0]).replace(chr(92), '/')}'")
    concat_file.write_text("\n".join(lines), encoding="utf-8")

    ffmpeg = find_ffmpeg()
    cmd = [
        ffmpeg,
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        str(concat_file),
        "-vf",
        "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,fps=30",
        "-c:v",
        "libx264",
        "-preset",
        "slow",
        "-crf",
        "17",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(OUTPUT_MP4),
    ]
    subprocess.run(cmd, check=True)
    return OUTPUT_MP4


if __name__ == "__main__":
    final_file = record_trailer()
    print(f"TRAILER_READY: {final_file}")
