import io
from typing import List

import pikepdf
from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pypdf import PdfReader, PdfWriter

router = APIRouter()

MAX_FILE_BYTES  = 50 * 1024 * 1024   # 50 MB per file
MAX_TOTAL_BYTES = 200 * 1024 * 1024  # 200 MB total
MAX_PAGES       = 200                # total pages across all files


def _strip_encryption(raw_bytes: bytes, filename: str) -> bytes:
    try:
        with pikepdf.open(io.BytesIO(raw_bytes), password="") as pdf:
            if pdf.is_encrypted:
                buf = io.BytesIO()
                pdf.save(buf)
                return buf.getvalue()
    except pikepdf.PasswordError:
        raise HTTPException(
            status_code=422,
            detail=f"'{filename}' is password-protected. Please remove the password before merging.",
        )
    except Exception:
        pass
    return raw_bytes


@router.post("/merge")
async def merge_pdfs(files: List[UploadFile] = File(...)):
    if len(files) < 2:
        raise HTTPException(status_code=422, detail="At least 2 PDF files are required.")
    if len(files) > 50:
        raise HTTPException(status_code=422, detail="Maximum 50 files can be merged at once.")

    total_bytes = 0
    readers: List[PdfReader] = []

    for f in files:
        ct = (f.content_type or "").lower()
        ext = (f.filename or "").lower().endswith(".pdf")
        if ct not in ("application/pdf", "application/octet-stream", "application/x-pdf", "") and not ext:
            raise HTTPException(status_code=415, detail=f"File '{f.filename}' is not a PDF.")

        raw_bytes = await f.read()

        if len(raw_bytes) > MAX_FILE_BYTES:
            raise HTTPException(status_code=413, detail=f"File '{f.filename}' exceeds 50 MB limit.")

        total_bytes += len(raw_bytes)
        if total_bytes > MAX_TOTAL_BYTES:
            raise HTTPException(status_code=413, detail="Total file size exceeds 200 MB limit.")

        raw_bytes = _strip_encryption(raw_bytes, f.filename or "file")

        try:
            readers.append(PdfReader(io.BytesIO(raw_bytes)))
        except Exception:
            raise HTTPException(
                status_code=422,
                detail=f"Could not read '{f.filename}'. The file may be corrupt or password-protected.",
            )

    total_pages = sum(len(r.pages) for r in readers)
    if total_pages > MAX_PAGES:
        raise HTTPException(status_code=422, detail=f"Combined PDF has {total_pages} pages. Maximum is {MAX_PAGES}.")

    writer = PdfWriter()
    for reader in readers:
        for page in reader.pages:
            writer.add_page(page)

    output = io.BytesIO()
    writer.write(output)
    output.seek(0)

    base_name = (files[0].filename or "merged").rsplit(".", 1)[0]
    filename = f"{base_name}_merged.pdf"

    return StreamingResponse(
        output,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "X-Files-Merged": str(len(files)),
        },
    )
