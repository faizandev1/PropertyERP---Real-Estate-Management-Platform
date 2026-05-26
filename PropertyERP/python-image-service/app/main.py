from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import Response

from app.image_optimizer import process_image
from app.schemas import ImageProcessResponse

app = FastAPI(
    title="PropertyERP Image Service",
    description="Optimize, enhance and watermark property images.",
    version="1.0.0",
)


@app.get("/")
def root():
    return {
        "success": True,
        "message": "PropertyERP Image Service is running.",
    }


@app.get("/health")
def health():
    return {
        "success": True,
        "message": "Image service healthy.",
    }


async def read_optional_watermark_file(watermark_image: Any) -> bytes | None:
    if watermark_image is None:
        return None

    if isinstance(watermark_image, str):
        return None

    if not isinstance(watermark_image, UploadFile):
        return None

    watermark_bytes = await watermark_image.read()

    if not watermark_bytes:
        return None

    return watermark_bytes


@app.post("/analyze", response_model=ImageProcessResponse)
async def analyze_image(
    image: UploadFile = File(...),
    watermark_type: str = Form("text"),
    watermark_text: str = Form("PropertyERP"),
    watermark_position: str = Form("diagonal"),
    watermark_opacity: str = Form("0.24"),
    watermark_size: str = Form("0.045"),
    max_width: str = Form("1600"),
    max_height: str = Form("1600"),
    quality: str = Form("82"),
    watermark_image: Any = File(None),
):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are allowed.")

    image_bytes = await image.read()

    if not image_bytes:
        raise HTTPException(status_code=400, detail="Image file is empty.")

    watermark_image_bytes = await read_optional_watermark_file(watermark_image)

    try:
        result = process_image(
            image_bytes=image_bytes,
            watermark_type=watermark_type,
            watermark_text=watermark_text,
            watermark_position=watermark_position,
            watermark_opacity=watermark_opacity,
            watermark_size=watermark_size,
            watermark_image_bytes=watermark_image_bytes,
            max_width=max_width,
            max_height=max_height,
            quality=quality,
        )
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Image processing failed: {error}")

    return ImageProcessResponse(
        success=True,
        message="Image analyzed successfully.",
        original_size_kb=result.original_size_kb,
        optimized_size_kb=result.optimized_size_kb,
        compression_percent=result.compression_percent,
        original_width=result.original_width,
        original_height=result.original_height,
        final_width=result.final_width,
        final_height=result.final_height,
        blur_score=result.blur_score,
        quality_status=result.quality_status,
        enhanced=result.enhanced,
        watermark_applied=result.watermark_applied,
        output_format=result.output_format,
        suggestions=result.suggestions,
    )


@app.post("/process")
async def process_property_image(
    image: UploadFile = File(...),
    watermark_type: str = Form("text"),
    watermark_text: str = Form("PropertyERP"),
    watermark_position: str = Form("diagonal"),
    watermark_opacity: str = Form("0.24"),
    watermark_size: str = Form("0.045"),
    max_width: str = Form("1600"),
    max_height: str = Form("1600"),
    quality: str = Form("82"),
    watermark_image: Any = File(None),
):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are allowed.")

    image_bytes = await image.read()

    if not image_bytes:
        raise HTTPException(status_code=400, detail="Image file is empty.")

    watermark_image_bytes = await read_optional_watermark_file(watermark_image)

    try:
        result = process_image(
            image_bytes=image_bytes,
            watermark_type=watermark_type,
            watermark_text=watermark_text,
            watermark_position=watermark_position,
            watermark_opacity=watermark_opacity,
            watermark_size=watermark_size,
            watermark_image_bytes=watermark_image_bytes,
            max_width=max_width,
            max_height=max_height,
            quality=quality,
        )
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Image processing failed: {error}")

    headers = {
        "X-Original-Size-Kb": str(result.original_size_kb),
        "X-Optimized-Size-Kb": str(result.optimized_size_kb),
        "X-Compression-Percent": str(result.compression_percent),
        "X-Blur-Score": str(result.blur_score),
        "X-Quality-Status": result.quality_status,
        "X-Enhanced": str(result.enhanced).lower(),
        "X-Watermark-Applied": str(result.watermark_applied).lower(),
        "X-Output-Format": result.output_format,
        "X-Suggestions": " | ".join(result.suggestions),
    }

    return Response(
        content=result.image_bytes,
        media_type="image/webp",
        headers=headers,
    )