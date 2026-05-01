import io
import json
import zipfile
from typing import List, Optional

import pikepdf
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pypdf import PdfReader, PdfWriter

router = APIRouter()

MAX_FILE_BYTES = 50 * 1024 * 1024   # 50 MB
MAX_PAGES      = 200


def _strip_encryption(raw_bytes: bytes) -> bytes:
    """Use pikepdf to remove AES/RC4 encryption before handing bytes to pypdf."""
    try:
        with pikepdf.open(io.BytesIO(raw_bytes), password="") as pdf:
            if pdf.is_encrypted:
                buf = io.BytesIO()
                pdf.save(buf)
                return buf.getvalue()
    except pikepdf.PasswordError:
        raise HTTPException(
            status_code=422,
            detail="PDF is password-protected. Please remove the password before splitting.",
        )
    except Exception:
        pass
    return raw_bytes


@router.post("/split")
async def split_pdf(
    file: UploadFile = File(...),
    mode: str = Form("pages"),
    # pages mode
    pages: Optional[str] = Form(None),
    # ranges mode
    ranges: Optional[str] = Form(None),
    merge: str = Form("false"),
    # size mode
    max_size_kb: Optional[str] = Form(None),
    allow_compression: str = Form("false"),
):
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
    except Exception:
        raise HTTPException(
            status_code=422,
            detail="Could not read PDF. The file may be corrupt or password-protected.",
        )

    total_pages = len(reader.pages)
    if total_pages > MAX_PAGES:
        raise HTTPException(status_code=422, detail=f"PDF has {total_pages} pages. Maximum is {MAX_PAGES}.")
    base_name = file.filename or "document"
    if base_name.lower().endswith(".pdf"):
        base_name = base_name[:-4]

    if mode == "pages":
        return _split_by_pages(reader, pages, merge == "true", total_pages, base_name)
    elif mode == "ranges":
        return _split_by_ranges(reader, ranges, merge == "true", total_pages, base_name)
    elif mode == "size":
        return _split_by_size(reader, max_size_kb, allow_compression == "true", total_pages, base_name)
    else:
        raise HTTPException(status_code=422, detail=f"Unknown mode: {mode}")


def _split_by_pages(reader: PdfReader, pages_json: Optional[str], do_merge: bool, total_pages: int, base_name: str):
    if not pages_json:
        raise HTTPException(status_code=422, detail="'pages' is required for pages mode.")

    try:
        page_numbers: List[int] = json.loads(pages_json)
    except (json.JSONDecodeError, TypeError, ValueError):
        raise HTTPException(status_code=422, detail="'pages' must be a JSON array of integers.")

    if not isinstance(page_numbers, list) or len(page_numbers) == 0:
        raise HTTPException(status_code=422, detail="At least one page must be selected.")

    invalid = [p for p in page_numbers if not isinstance(p, int) or p < 1 or p > total_pages]
    if invalid:
        raise HTTPException(
            status_code=422,
            detail=f"Page numbers out of range (1–{total_pages}): {invalid[:5]}",
        )

    page_numbers = sorted(set(page_numbers))

    zip_buffer = io.BytesIO()

    if do_merge:
        writer = PdfWriter()
        for page_num in page_numbers:
            writer.add_page(reader.pages[page_num - 1])
        pdf_bytes = io.BytesIO()
        writer.write(pdf_bytes)
        pdf_bytes.seek(0)
        with zipfile.ZipFile(zip_buffer, mode="w", compression=zipfile.ZIP_DEFLATED) as zf:
            zf.writestr(f"{base_name}_pages.pdf", pdf_bytes.read())
        zip_name = f"{base_name}_pages.zip"
    else:
        padding = len(str(total_pages))
        with zipfile.ZipFile(zip_buffer, mode="w", compression=zipfile.ZIP_DEFLATED) as zf:
            for page_num in page_numbers:
                writer = PdfWriter()
                writer.add_page(reader.pages[page_num - 1])
                page_bytes = io.BytesIO()
                writer.write(page_bytes)
                page_bytes.seek(0)
                zf.writestr(f"{base_name}_page_{str(page_num).zfill(padding)}.pdf", page_bytes.read())
        zip_name = f"{base_name}_split.zip"

    zip_buffer.seek(0)
    return StreamingResponse(
        zip_buffer,
        media_type="application/zip",
        headers={
            "Content-Disposition": f'attachment; filename="{zip_name}"',
            "X-Pages-Extracted": str(len(page_numbers)),
        },
    )


def _split_by_ranges(
    reader: PdfReader,
    ranges_json: Optional[str],
    do_merge: bool,
    total_pages: int,
    base_name: str,
):
    if not ranges_json:
        raise HTTPException(status_code=422, detail="'ranges' is required for ranges mode.")

    try:
        range_groups: List[List[int]] = json.loads(ranges_json)
    except (json.JSONDecodeError, TypeError, ValueError):
        raise HTTPException(status_code=422, detail="'ranges' must be a JSON array of arrays of integers.")

    if not isinstance(range_groups, list) or len(range_groups) == 0:
        raise HTTPException(status_code=422, detail="At least one range must be provided.")

    for group in range_groups:
        for p in group:
            if not isinstance(p, int) or p < 1 or p > total_pages:
                raise HTTPException(
                    status_code=422,
                    detail=f"Page number {p} out of range (1–{total_pages}).",
                )

    zip_buffer = io.BytesIO()

    if do_merge:
        writer = PdfWriter()
        for group in range_groups:
            for page_num in group:
                writer.add_page(reader.pages[page_num - 1])
        pdf_bytes = io.BytesIO()
        writer.write(pdf_bytes)
        pdf_bytes.seek(0)
        with zipfile.ZipFile(zip_buffer, mode="w", compression=zipfile.ZIP_DEFLATED) as zf:
            zf.writestr(f"{base_name}_merged.pdf", pdf_bytes.read())
        zip_name = f"{base_name}_merged.zip"
    else:
        padding = len(str(len(range_groups)))
        with zipfile.ZipFile(zip_buffer, mode="w", compression=zipfile.ZIP_DEFLATED) as zf:
            for i, group in enumerate(range_groups, 1):
                writer = PdfWriter()
                for page_num in group:
                    writer.add_page(reader.pages[page_num - 1])
                pdf_bytes = io.BytesIO()
                writer.write(pdf_bytes)
                pdf_bytes.seek(0)
                zf.writestr(f"{base_name}_range_{str(i).zfill(padding)}.pdf", pdf_bytes.read())
        zip_name = f"{base_name}_ranges.zip"

    zip_buffer.seek(0)
    total_extracted = sum(len(g) for g in range_groups)
    return StreamingResponse(
        zip_buffer,
        media_type="application/zip",
        headers={
            "Content-Disposition": f'attachment; filename="{zip_name}"',
            "X-Pages-Extracted": str(total_extracted),
        },
    )


def _split_by_size(
    reader: PdfReader,
    max_size_kb_str: Optional[str],
    do_compress: bool,
    total_pages: int,
    base_name: str,
):
    if not max_size_kb_str:
        raise HTTPException(status_code=422, detail="'max_size_kb' is required for size mode.")

    try:
        max_bytes = int(float(max_size_kb_str)) * 1024
    except (ValueError, TypeError):
        raise HTTPException(status_code=422, detail="'max_size_kb' must be a number.")

    if max_bytes <= 0:
        raise HTTPException(status_code=422, detail="'max_size_kb' must be greater than 0.")

    # Measure each page individually
    page_sizes = []
    for i in range(total_pages):
        w = PdfWriter()
        w.add_page(reader.pages[i])
        if do_compress:
            w.compress_content_streams()
        buf = io.BytesIO()
        w.write(buf)
        page_sizes.append(buf.tell())

    # Greedy packing into groups
    groups: List[List[int]] = []
    current_group: List[int] = []
    current_size = 0

    for i, size in enumerate(page_sizes):
        page_num = i + 1
        if current_group and current_size + size > max_bytes:
            groups.append(current_group)
            current_group = [page_num]
            current_size = size
        else:
            current_group.append(page_num)
            current_size += size

    if current_group:
        groups.append(current_group)

    padding = len(str(len(groups)))
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, mode="w", compression=zipfile.ZIP_DEFLATED) as zf:
        for i, group in enumerate(groups, 1):
            writer = PdfWriter()
            for page_num in group:
                writer.add_page(reader.pages[page_num - 1])
            if do_compress:
                writer.compress_content_streams()
            pdf_bytes = io.BytesIO()
            writer.write(pdf_bytes)
            pdf_bytes.seek(0)
            zf.writestr(f"{base_name}_part_{str(i).zfill(padding)}.pdf", pdf_bytes.read())

    zip_buffer.seek(0)
    return StreamingResponse(
        zip_buffer,
        media_type="application/zip",
        headers={
            "Content-Disposition": f'attachment; filename="{base_name}_size_split.zip"',
            "X-Pages-Extracted": str(total_pages),
        },
    )
