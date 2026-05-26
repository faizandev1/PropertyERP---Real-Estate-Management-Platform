from pydantic import BaseModel


class ImageProcessResponse(BaseModel):
    success: bool
    message: str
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