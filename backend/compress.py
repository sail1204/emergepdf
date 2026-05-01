import io

import pikepdf
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pypdf import PdfReader, PdfWriter

router = APIRouter()

MAX_FILE_BYTES = 50 * 1024 * 1024   # 50 MB
MAX_PAGES      = 200

LEVELS = ('extreme', 'recommended', 'less')

# Typical output-size ratios used for UI estimates (sent back as a header)
RATIO = {'extreme': 0.22, 'recommended': 0.42, 'less': 0.67}


def _strip_encryption(raw_bytes: bytes) -> bytes:
    try:
        with pikepdf.open(io.BytesIO(raw_bytes), password="") as pdf:
            if pdf.is_encrypted:
                buf = io.BytesIO()
                pdf.save(buf)
                return buf.getvalue()
    except pikepdf.PasswordError:
        raise HTTPException(
            status_code=422,
            detail="PDF is password-protected. Please remove the password before compressing.",
        )
    except Exception:
        pass
    return raw_bytes


def _compress_images(pdf: pikepdf.Pdf, jpeg_quality: int, max_dpi: int) -> None:
    """Re-encode colour/greyscale images as JPEG at the requested quality."""
    from PIL import Image as PILImage

    for page in pdf.pages:
        for _, raw_obj in page.images.items():
            try:
                pdfimg = pikepdf.PdfImage(raw_obj.with_same_owner_as(pdf))
                pil = pdfimg.as_pil_image()

                # Downsample if DPI exceeds max_dpi
                if max_dpi and hasattr(pil, 'info'):
                    dpi = pil.info.get('dpi', (72, 72))
                    src_dpi = dpi[0] if isinstance(dpi, tuple) else dpi
                    if src_dpi and src_dpi > max_dpi:
                        scale = max_dpi / src_dpi
                        new_w = max(1, int(pil.width * scale))
                        new_h = max(1, int(pil.height * scale))
                        pil = pil.resize((new_w, new_h), PILImage.LANCZOS)

                # Convert and re-encode
                if pil.mode in ('RGBA', 'P', 'LA'):
                    pil = pil.convert('RGB')
                elif pil.mode == 'L':
                    pass  # keep greyscale as-is
                else:
                    pil = pil.convert('RGB')

                buf = io.BytesIO()
                pil.save(buf, format='JPEG', quality=jpeg_quality, optimize=True)
                buf.seek(0)

                # Replace the image stream in the PDF
                new_img = pikepdf.PdfImage.from_file(buf)
                raw_obj.with_same_owner_as(pdf).stream_data = new_img._data
            except Exception:
                pass  # leave image untouched on any error


def _run_compress(raw_bytes: bytes, level: str) -> bytes:
    settings = {
        'extreme':      {'jpeg_quality': 22, 'max_dpi': 72,  'strip_meta': True},
        'recommended':  {'jpeg_quality': 55, 'max_dpi': 120, 'strip_meta': False},
        'less':         {'jpeg_quality': 80, 'max_dpi': 0,   'strip_meta': False},
    }[level]

    with pikepdf.open(io.BytesIO(raw_bytes)) as pdf:
        # Strip metadata for extreme mode
        if settings['strip_meta']:
            try:
                with pdf.open_metadata() as meta:
                    meta.clear()
            except Exception:
                pass
            try:
                pdf.docinfo.clear()
            except Exception:
                pass

        # Recompress images for extreme and recommended
        if level in ('extreme', 'recommended'):
            try:
                _compress_images(pdf, settings['jpeg_quality'], settings['max_dpi'])
            except Exception:
                pass

        out = io.BytesIO()
        pdf.save(
            out,
            compress_streams=True,
            object_stream_mode=pikepdf.ObjectStreamMode.generate,
            recompress_flate=True,
        )
        result = out.getvalue()

    # If pikepdf made it larger (rare — very small files), fall back to pypdf copy
    if len(result) >= len(raw_bytes):
        try:
            reader = PdfReader(io.BytesIO(raw_bytes))
            writer = PdfWriter()
            for page in reader.pages:
                writer.add_page(page)
            writer.compress_content_streams()
            fallback = io.BytesIO()
            writer.write(fallback)
            candidate = fallback.getvalue()
            if len(candidate) < len(raw_bytes):
                return candidate
        except Exception:
            pass

    return result


@router.post("/compress")
async def compress_pdf(
    file: UploadFile = File(...),
    level: str = Form("recommended"),
):
    ct = (file.content_type or "").lower()
    ext = (file.filename or "").lower().endswith(".pdf")
    if ct not in ("application/pdf", "application/octet-stream", "application/x-pdf", "") and not ext:
        raise HTTPException(status_code=415, detail="Only PDF files are accepted.")

    if level not in LEVELS:
        raise HTTPException(status_code=422, detail=f"level must be one of: {', '.join(LEVELS)}")

    raw_bytes = await file.read()
    if len(raw_bytes) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds 50 MB limit.")

    raw_bytes = _strip_encryption(raw_bytes)

    try:
        page_count = len(PdfReader(io.BytesIO(raw_bytes)).pages)
    except Exception:
        raise HTTPException(status_code=422, detail="Could not read PDF. The file may be corrupt or password-protected.")
    if page_count > MAX_PAGES:
        raise HTTPException(status_code=422, detail=f"PDF has {page_count} pages. Maximum is {MAX_PAGES}.")

    try:
        compressed = _run_compress(raw_bytes, level)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not compress PDF: {exc}")

    base_name = (file.filename or "document").rsplit(".", 1)[0]
    filename = f"{base_name}_compressed.pdf"
    original_size = len(raw_bytes)
    compressed_size = len(compressed)

    return StreamingResponse(
        io.BytesIO(compressed),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "X-Original-Size": str(original_size),
            "X-Compressed-Size": str(compressed_size),
        },
    )
