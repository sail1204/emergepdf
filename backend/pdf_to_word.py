import io
import tempfile
import os

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pdf2docx import Converter
from pypdf import PdfReader

router = APIRouter()

MAX_FILE_BYTES = 50 * 1024 * 1024  # 50 MB
MAX_PAGES = 200


def _strip_encryption(raw_bytes: bytes) -> bytes:
    try:
        import pikepdf
        with pikepdf.open(io.BytesIO(raw_bytes), password="") as pdf:
            if pdf.is_encrypted:
                buf = io.BytesIO()
                pdf.save(buf)
                return buf.getvalue()
    except Exception:
        pass
    return raw_bytes


@router.post("/pdf-to-word")
async def pdf_to_word(file: UploadFile = File(...)):
    ct = (file.content_type or "").lower()
    ext = (file.filename or "").lower().endswith(".pdf")
    if ct not in ("application/pdf", "application/octet-stream", "application/x-pdf", "") and not ext:
        raise HTTPException(status_code=415, detail="Only PDF files are accepted.")

    raw_bytes = await file.read()
    if len(raw_bytes) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds 50 MB limit.")

    raw_bytes = _strip_encryption(raw_bytes)

    try:
        reader = PdfReader(io.BytesIO(raw_bytes))
        page_count = len(reader.pages)
    except Exception:
        raise HTTPException(status_code=422, detail="Could not read PDF. The file may be corrupt or password-protected.")

    if page_count > MAX_PAGES:
        raise HTTPException(status_code=422, detail=f"PDF has {page_count} pages. Maximum is {MAX_PAGES}.")

    try:
        with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp_pdf:
            tmp_pdf.write(raw_bytes)
            tmp_pdf_path = tmp_pdf.name

        tmp_docx_path = tmp_pdf_path.replace(".pdf", ".docx")

        cv = Converter(tmp_pdf_path)
        cv.convert(tmp_docx_path)
        cv.close()

        with open(tmp_docx_path, "rb") as f:
            docx_bytes = f.read()
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not convert PDF: {exc}")
    finally:
        for path in (tmp_pdf_path, tmp_docx_path):
            try:
                os.unlink(path)
            except Exception:
                pass

    base_name = (file.filename or "document").rsplit(".", 1)[0]
    filename = f"{base_name}.docx"

    return StreamingResponse(
        io.BytesIO(docx_bytes),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
