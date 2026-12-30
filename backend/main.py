import traceback

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from compress import router as compress_router
from merge import router as merge_router
from pdf_to_word import router as pdf_to_word_router
from split import router as split_router

app = FastAPI(title="EmergePDF API")


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    traceback.print_exc()
    return JSONResponse(status_code=500, content={"detail": str(exc) or "Internal server error"})

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://emergepdf.com",
        "https://www.emergepdf.com",
        "https://emergepdf.vercel.app",
        "http://localhost:3000",
    ],
    allow_methods=["POST"],
    allow_headers=["content-type"],
    # Without this the browser cannot read the sizes shown after compressing.
    expose_headers=["content-disposition", "x-original-size", "x-compressed-size"],
)

app.include_router(split_router)
app.include_router(compress_router)
app.include_router(merge_router)
app.include_router(pdf_to_word_router)


@app.get("/health")
def health():
    return {"status": "ok"}
