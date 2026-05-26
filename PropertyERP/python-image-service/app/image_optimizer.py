import io
import math
from dataclasses import dataclass
from typing import Literal

import cv2
import numpy as np
from PIL import Image, ImageEnhance, ImageDraw, ImageFont, ImageOps


WatermarkType = Literal["none", "text", "image"]
WatermarkPosition = Literal[
    "center",
    "bottom_right",
    "bottom_left",
    "top_right",
    "top_left",
    "diagonal",
]


@dataclass
class ProcessedImage:
    image_bytes: bytes
    original_size_kb: float
    optimized_size_kb: float
    compression_percent: float
    original_width: int
    original_height: int
    final_width: int
    final_height: int
    blur_score: float
    quality_status: str
    enhanced: bool
    watermark_applied: bool
    output_format: str
    suggestions: list[str]


def _safe_float(value: str | None, default: float) -> float:
    try:
        if value is None:
            return default
        return float(value)
    except Exception:
        return default


def _safe_int(value: str | None, default: int) -> int:
    try:
        if value is None:
            return default
        return int(float(value))
    except Exception:
        return default


def _open_image(image_bytes: bytes) -> Image.Image:
    image = Image.open(io.BytesIO(image_bytes))
    image = ImageOps.exif_transpose(image)
    if image.mode not in ("RGB", "RGBA"):
        image = image.convert("RGB")
    return image


def _resize_image(image: Image.Image, max_width: int, max_height: int) -> Image.Image:
    width, height = image.size

    if width <= max_width and height <= max_height:
        return image

    ratio = min(max_width / width, max_height / height)
    new_width = max(1, int(width * ratio))
    new_height = max(1, int(height * ratio))

    return image.resize((new_width, new_height), Image.Resampling.LANCZOS)


def _calculate_blur_score(image: Image.Image) -> float:
    rgb_image = image.convert("RGB")
    np_image = np.array(rgb_image)
    gray = cv2.cvtColor(np_image, cv2.COLOR_RGB2GRAY)
    score = cv2.Laplacian(gray, cv2.CV_64F).var()
    return round(float(score), 2)


def _quality_status_from_blur(blur_score: float) -> str:
    if blur_score < 60:
        return "blurry"
    if blur_score < 120:
        return "medium"
    return "good"


def _enhance_image(image: Image.Image, blur_score: float) -> tuple[Image.Image, bool]:
    enhanced = False

    if blur_score < 120:
        sharpness = ImageEnhance.Sharpness(image)
        image = sharpness.enhance(1.8)
        enhanced = True

        contrast = ImageEnhance.Contrast(image)
        image = contrast.enhance(1.08)

        color = ImageEnhance.Color(image)
        image = color.enhance(1.04)

    return image, enhanced


def _load_font(font_size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    font_candidates = [
        "arial.ttf",
        "Arial.ttf",
        "DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/arial.ttf",
    ]

    for font_path in font_candidates:
        try:
            return ImageFont.truetype(font_path, font_size)
        except Exception:
            continue

    return ImageFont.load_default()


def _get_text_size(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.ImageFont) -> tuple[int, int]:
    try:
        box = draw.textbbox((0, 0), text, font=font)
        return box[2] - box[0], box[3] - box[1]
    except Exception:
        return draw.textlength(text, font=font), 30


def _position_xy(
    image_width: int,
    image_height: int,
    watermark_width: int,
    watermark_height: int,
    position: WatermarkPosition,
    margin: int,
) -> tuple[int, int]:
    if position == "top_left":
        return margin, margin

    if position == "top_right":
        return image_width - watermark_width - margin, margin

    if position == "bottom_left":
        return margin, image_height - watermark_height - margin

    if position == "bottom_right":
        return image_width - watermark_width - margin, image_height - watermark_height - margin

    return (image_width - watermark_width) // 2, (image_height - watermark_height) // 2


def _apply_text_watermark(
    image: Image.Image,
    text: str,
    position: WatermarkPosition,
    opacity: float,
    size_percent: float,
) -> Image.Image:
    if not text.strip():
        return image

    base = image.convert("RGBA")
    width, height = base.size

    opacity_value = max(0, min(255, int(255 * opacity)))
    font_size = max(18, int(min(width, height) * size_percent))
    font = _load_font(font_size)

    overlay = Image.new("RGBA", base.size, (255, 255, 255, 0))
    draw = ImageDraw.Draw(overlay)

    text_width, text_height = _get_text_size(draw, text, font)
    margin = max(18, int(min(width, height) * 0.035))

    if position == "diagonal":
        diagonal_layer = Image.new("RGBA", base.size, (255, 255, 255, 0))
        diagonal_draw = ImageDraw.Draw(diagonal_layer)

        step_x = max(text_width + 160, int(width * 0.45))
        step_y = max(text_height + 100, int(height * 0.25))

        for y in range(-height, height * 2, step_y):
            for x in range(-width, width * 2, step_x):
                diagonal_draw.text(
                    (x, y),
                    text,
                    font=font,
                    fill=(255, 255, 255, opacity_value),
                    stroke_width=max(1, font_size // 24),
                    stroke_fill=(0, 0, 0, max(20, opacity_value // 3)),
                )

        rotated = diagonal_layer.rotate(-28, expand=False)
        return Image.alpha_composite(base, rotated).convert("RGB")

    x, y = _position_xy(width, height, text_width, text_height, position, margin)

    draw.text(
        (x, y),
        text,
        font=font,
        fill=(255, 255, 255, opacity_value),
        stroke_width=max(1, font_size // 22),
        stroke_fill=(0, 0, 0, max(35, opacity_value // 2)),
    )

    return Image.alpha_composite(base, overlay).convert("RGB")


def _apply_image_watermark(
    image: Image.Image,
    watermark_bytes: bytes,
    position: WatermarkPosition,
    opacity: float,
    size_percent: float,
) -> Image.Image:
    if not watermark_bytes:
        return image

    base = image.convert("RGBA")
    width, height = base.size

    watermark = Image.open(io.BytesIO(watermark_bytes))
    watermark = ImageOps.exif_transpose(watermark).convert("RGBA")

    target_width = max(40, int(width * size_percent * 3))
    ratio = target_width / watermark.width
    target_height = max(1, int(watermark.height * ratio))

    watermark = watermark.resize((target_width, target_height), Image.Resampling.LANCZOS)

    alpha = watermark.getchannel("A")
    alpha = alpha.point(lambda value: int(value * max(0, min(1, opacity))))
    watermark.putalpha(alpha)

    overlay = Image.new("RGBA", base.size, (255, 255, 255, 0))
    margin = max(18, int(min(width, height) * 0.035))

    x, y = _position_xy(width, height, target_width, target_height, position, margin)

    if position == "diagonal":
        for row in range(margin, height, target_height + margin * 3):
            for col in range(margin, width, target_width + margin * 3):
                overlay.alpha_composite(watermark, (col, row))
    else:
        overlay.alpha_composite(watermark, (x, y))

    return Image.alpha_composite(base, overlay).convert("RGB")


def _save_webp(image: Image.Image, quality: int) -> bytes:
    output = io.BytesIO()
    image.convert("RGB").save(
        output,
        format="WEBP",
        quality=quality,
        method=6,
        optimize=True,
    )
    return output.getvalue()


def process_image(
    image_bytes: bytes,
    watermark_type: str = "text",
    watermark_text: str = "PropertyERP",
    watermark_position: str = "diagonal",
    watermark_opacity: str | None = "0.24",
    watermark_size: str | None = "0.045",
    watermark_image_bytes: bytes | None = None,
    max_width: str | None = "1600",
    max_height: str | None = "1600",
    quality: str | None = "82",
) -> ProcessedImage:
    original_size_kb = round(len(image_bytes) / 1024, 2)

    image = _open_image(image_bytes)
    original_width, original_height = image.size

    max_width_value = _safe_int(max_width, 1600)
    max_height_value = _safe_int(max_height, 1600)
    quality_value = max(55, min(95, _safe_int(quality, 82)))

    image = _resize_image(image, max_width_value, max_height_value)

    blur_score = _calculate_blur_score(image)
    quality_status = _quality_status_from_blur(blur_score)

    image, enhanced = _enhance_image(image, blur_score)

    watermark_applied = False
    clean_watermark_type = (watermark_type or "text").lower().strip()
    clean_position = (watermark_position or "diagonal").lower().strip()

    allowed_positions = {
        "center",
        "bottom_right",
        "bottom_left",
        "top_right",
        "top_left",
        "diagonal",
    }

    if clean_position not in allowed_positions:
        clean_position = "diagonal"

    opacity_value = max(0.03, min(0.7, _safe_float(watermark_opacity, 0.24)))
    size_value = max(0.02, min(0.18, _safe_float(watermark_size, 0.045)))

    if clean_watermark_type == "text":
        image = _apply_text_watermark(
            image=image,
            text=watermark_text or "PropertyERP",
            position=clean_position,  # type: ignore[arg-type]
            opacity=opacity_value,
            size_percent=size_value,
        )
        watermark_applied = True

    elif clean_watermark_type == "image" and watermark_image_bytes:
        image = _apply_image_watermark(
            image=image,
            watermark_bytes=watermark_image_bytes,
            position=clean_position,  # type: ignore[arg-type]
            opacity=opacity_value,
            size_percent=size_value,
        )
        watermark_applied = True

    final_bytes = _save_webp(image, quality_value)
    optimized_size_kb = round(len(final_bytes) / 1024, 2)

    compression_percent = 0.0
    if original_size_kb > 0:
        compression_percent = round(
            max(0, (1 - (optimized_size_kb / original_size_kb)) * 100),
            2,
        )

    final_width, final_height = image.size

    suggestions: list[str] = []

    if quality_status == "blurry":
        suggestions.append("Image is blurry. Ask seller to upload a clearer photo if possible.")
    elif quality_status == "medium":
        suggestions.append("Image was slightly blurry and has been enhanced.")
    else:
        suggestions.append("Image looks clear enough for listing.")

    if compression_percent >= 40:
        suggestions.append("Image was compressed successfully for faster page loading.")
    else:
        suggestions.append("Image was already small, so compression change is limited.")

    if watermark_applied:
        suggestions.append("Watermark applied to help protect the property image.")
    else:
        suggestions.append("No watermark was applied.")

    return ProcessedImage(
        image_bytes=final_bytes,
        original_size_kb=original_size_kb,
        optimized_size_kb=optimized_size_kb,
        compression_percent=compression_percent,
        original_width=original_width,
        original_height=original_height,
        final_width=final_width,
        final_height=final_height,
        blur_score=blur_score,
        quality_status=quality_status,
        enhanced=enhanced,
        watermark_applied=watermark_applied,
        output_format="webp",
        suggestions=suggestions,
    )