'use client';

import { useRef, useState } from 'react';
import type { Annotation, EditTool } from '../hooks/useEditMachine';
import { nextAnnotationId } from '../hooks/useEditMachine';
import styles from './AnnotationLayer.module.css';

type Props = {
  pageIndex: number;
  width: number;
  height: number;
  activeTool: EditTool;
  pendingSignature: string | null;
  annotations: Annotation[];
  onAdd: (annotation: Annotation) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onResize: (id: string, width: number, height: number) => void;
  onResizeStamp: (id: string, size: number) => void;
};

type WhiteoutDrag = { startX: number; startY: number; currentX: number; currentY: number } | null;
type MoveDrag = { id: string; offsetX: number; offsetY: number; liveX: number; liveY: number } | null;
type ResizeDrag = { id: string; origW: number; origH: number; startX: number; startY: number; liveW: number; liveH: number } | null;
type StampResizeDrag = { id: string; origSize: number; startX: number; startY: number; liveSize: number } | null;

const HANDLE_PX = 8; // resize handle size in pixels

export function AnnotationLayer({ pageIndex, width, height, activeTool, pendingSignature, annotations, onAdd, onRemove, onMove, onResize, onResizeStamp }: Props) {
  const [drag, setDrag] = useState<WhiteoutDrag>(null);
  const [moveDrag, setMoveDrag] = useState<MoveDrag>(null);
  const [resizeDrag, setResizeDrag] = useState<ResizeDrag>(null);
  const [stampResizeDrag, setStampResizeDrag] = useState<StampResizeDrag>(null);
  const [editingText, setEditingText] = useState<{ x: number; y: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const wasInteractingRef = useRef(false);

  const pageAnnotations = annotations.filter((a) => a.pageIndex === pageIndex);

  function svgCoords(e: React.MouseEvent): { x: number; y: number } {
    const rect = svgRef.current!.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / width,
      y: (e.clientY - rect.top) / height,
    };
  }

  function handleAnnotationMouseDown(e: React.MouseEvent, ann: Annotation) {
    e.stopPropagation();
    const { x, y } = svgCoords(e);
    setMoveDrag({ id: ann.id, offsetX: x - ann.x, offsetY: y - ann.y, liveX: ann.x, liveY: ann.y });
  }

  function handleResizeMouseDown(e: React.MouseEvent, ann: Annotation & { width: number; height: number }) {
    e.stopPropagation();
    const { x, y } = svgCoords(e);
    setResizeDrag({ id: ann.id, origW: ann.width, origH: ann.height, startX: x, startY: y, liveW: ann.width, liveH: ann.height });
  }

  function handleStampResizeMouseDown(e: React.MouseEvent, ann: Annotation & { size: number }) {
    e.stopPropagation();
    const { x, y } = svgCoords(e);
    setStampResizeDrag({ id: ann.id, origSize: ann.size, startX: x, startY: y, liveSize: ann.size });
  }

  function handleMouseDown(e: React.MouseEvent) {
    if (activeTool === 'whiteout') {
      const { x, y } = svgCoords(e);
      setDrag({ startX: x, startY: y, currentX: x, currentY: y });
    }
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (stampResizeDrag) {
      const { x, y } = svgCoords(e);
      const delta = (x - stampResizeDrag.startX + y - stampResizeDrag.startY) / 2;
      setStampResizeDrag((d) => d ? { ...d, liveSize: Math.max(0.03, d.origSize + delta) } : null);
      return;
    }
    if (resizeDrag) {
      const { x, y } = svgCoords(e);
      setResizeDrag((d) => d ? {
        ...d,
        liveW: Math.max(0.04, d.origW + (x - d.startX)),
        liveH: Math.max(0.02, d.origH + (y - d.startY)),
      } : null);
      return;
    }
    if (moveDrag) {
      const { x, y } = svgCoords(e);
      setMoveDrag((d) => d ? { ...d, liveX: x - d.offsetX, liveY: y - d.offsetY } : null);
      return;
    }
    if (!drag) return;
    const { x, y } = svgCoords(e);
    setDrag((d) => d ? { ...d, currentX: x, currentY: y } : null);
  }

  function handleMouseUp(e: React.MouseEvent) {
    if (stampResizeDrag) {
      onResizeStamp(stampResizeDrag.id, stampResizeDrag.liveSize);
      setStampResizeDrag(null);
      wasInteractingRef.current = true;
      return;
    }
    if (resizeDrag) {
      onResize(resizeDrag.id, resizeDrag.liveW, resizeDrag.liveH);
      setResizeDrag(null);
      wasInteractingRef.current = true;
      return;
    }
    if (moveDrag) {
      onMove(moveDrag.id, moveDrag.liveX, moveDrag.liveY);
      setMoveDrag(null);
      wasInteractingRef.current = true;
      return;
    }
    if (activeTool === 'whiteout' && drag) {
      const w = Math.abs(drag.currentX - drag.startX);
      const h = Math.abs(drag.currentY - drag.startY);
      if (w > 0.01 && h > 0.01) {
        onAdd({
          id: nextAnnotationId(),
          pageIndex,
          type: 'whiteout',
          x: Math.min(drag.startX, drag.currentX),
          y: Math.min(drag.startY, drag.currentY),
          width: w,
          height: h,
        });
      }
      setDrag(null);
    }
  }

  function handleClick(e: React.MouseEvent) {
    if (wasInteractingRef.current) { wasInteractingRef.current = false; return; }
    const { x, y } = svgCoords(e);

    if (activeTool === 'text') {
      setEditingText({ x, y });
      return;
    }

    if (activeTool === 'sign' && pendingSignature) {
      onAdd({
        id: nextAnnotationId(),
        pageIndex,
        type: 'sign',
        x: x - 0.15,
        y: y - 0.05,
        width: 0.3,
        height: 0.1,
        dataUrl: pendingSignature,
      });
    }

    if (activeTool === 'tick') {
      onAdd({ id: nextAnnotationId(), pageIndex, type: 'tick', x: x - 0.03, y: y - 0.03, size: 0.06 });
    }

    if (activeTool === 'cross') {
      onAdd({ id: nextAnnotationId(), pageIndex, type: 'cross', x: x - 0.03, y: y - 0.03, size: 0.06 });
    }
  }

  function commitText(content: string, x: number, y: number) {
    setEditingText(null);
    if (!content.trim()) return;
    onAdd({
      id: nextAnnotationId(),
      pageIndex,
      type: 'text',
      x,
      y,
      content: content.trim(),
      fontSize: 14,
    });
  }

  const isInteracting = !!(moveDrag || resizeDrag || stampResizeDrag);
  const cursor =
    isInteracting ? ((resizeDrag || stampResizeDrag) ? 'se-resize' : 'grabbing') :
    activeTool === 'text' ? 'text' :
    activeTool === 'sign' && pendingSignature ? 'crosshair' :
    activeTool === 'whiteout' ? 'crosshair' :
    activeTool === 'tick' ? 'crosshair' :
    activeTool === 'cross' ? 'crosshair' :
    'default';

  const preview = drag ? {
    x: Math.min(drag.startX, drag.currentX) * width,
    y: Math.min(drag.startY, drag.currentY) * height,
    w: Math.abs(drag.currentX - drag.startX) * width,
    h: Math.abs(drag.currentY - drag.startY) * height,
  } : null;

  return (
    <svg
      ref={svgRef}
      className={styles.layer}
      style={{ width, height, cursor }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onClick={handleClick}
    >
      {pageAnnotations.map((ann) => {
        const isMoving = moveDrag?.id === ann.id;
        const isResizing = resizeDrag?.id === ann.id;
        const ax = (isMoving ? moveDrag!.liveX : ann.x) * width;
        const ay = (isMoving ? moveDrag!.liveY : ann.y) * height;

        if (ann.type === 'whiteout') {
          const aw = (isResizing ? resizeDrag!.liveW : ann.width) * width;
          const ah = (isResizing ? resizeDrag!.liveH : ann.height) * height;
          return (
            <g key={ann.id} style={{ cursor: 'grab' }} onMouseDown={(e) => handleAnnotationMouseDown(e, ann)}>
              <rect x={ax} y={ay} width={aw} height={ah} fill="white" />
              <rect x={ax} y={ay} width={aw} height={ah} fill="none" stroke="#ccc" strokeWidth="1" strokeDasharray="4 2" />
              <text x={ax + aw - 4} y={ay + 4} fontSize="10" fill="#aaa" textAnchor="end" dominantBaseline="hanging"
                style={{ cursor: 'pointer' }}
                className={styles.removeHandle}
                onClick={(e) => { e.stopPropagation(); onRemove(ann.id); }}>✕</text>
              <rect
                x={ax + aw - HANDLE_PX / 2} y={ay + ah - HANDLE_PX / 2}
                width={HANDLE_PX} height={HANDLE_PX}
                rx="1"
                fill="#fff" stroke="#999" strokeWidth="1"
                style={{ cursor: 'se-resize' }}
                onMouseDown={(e) => handleResizeMouseDown(e, ann)}
              />
            </g>
          );
        }

        if (ann.type === 'text') {
          return (
            <g key={ann.id} style={{ cursor: 'grab' }} onMouseDown={(e) => handleAnnotationMouseDown(e, ann)}>
              <text x={ax} y={ay} fontSize={ann.fontSize} fill="#000" dominantBaseline="hanging">{ann.content}</text>
              <text x={ax - 2} y={ay - 2} fontSize="10" fill="#aaa" textAnchor="end"
                style={{ cursor: 'pointer' }}
                className={styles.removeHandle}
                onClick={(e) => { e.stopPropagation(); onRemove(ann.id); }}>✕</text>
            </g>
          );
        }

        if (ann.type === 'sign') {
          const aw = (isResizing ? resizeDrag!.liveW : ann.width) * width;
          const ah = (isResizing ? resizeDrag!.liveH : ann.height) * height;
          return (
            <g key={ann.id} style={{ cursor: 'grab' }} onMouseDown={(e) => handleAnnotationMouseDown(e, ann)}>
              <image href={ann.dataUrl} x={ax} y={ay} width={aw} height={ah} />
              <text x={ax + aw} y={ay} fontSize="10" fill="#aaa" textAnchor="end"
                style={{ cursor: 'pointer' }}
                className={styles.removeHandle}
                onClick={(e) => { e.stopPropagation(); onRemove(ann.id); }}>✕</text>
              <rect
                x={ax + aw - HANDLE_PX / 2} y={ay + ah - HANDLE_PX / 2}
                width={HANDLE_PX} height={HANDLE_PX}
                rx="1"
                fill="#fff" stroke="#999" strokeWidth="1"
                style={{ cursor: 'se-resize' }}
                onMouseDown={(e) => handleResizeMouseDown(e, ann)}
              />
            </g>
          );
        }

        if (ann.type === 'tick') {
          const s = (stampResizeDrag?.id === ann.id ? stampResizeDrag.liveSize : ann.size) * width;
          return (
            <g key={ann.id} style={{ cursor: 'grab' }} onMouseDown={(e) => handleAnnotationMouseDown(e, ann)}>
              <rect x={ax} y={ay} width={s} height={s} fill="transparent" />
              <polyline
                points={`${ax},${ay + 0.55 * s} ${ax + 0.38 * s},${ay + s} ${ax + s},${ay + 0.12 * s}`}
                fill="none" stroke="#000" strokeWidth={Math.max(2, s * 0.07)}
                strokeLinecap="round" strokeLinejoin="round"
              />
              <text x={ax + s} y={ay} fontSize="10" fill="#aaa" textAnchor="end"
                style={{ cursor: 'pointer' }}
                className={styles.removeHandle}
                onClick={(e) => { e.stopPropagation(); onRemove(ann.id); }}>✕</text>
              <rect
                x={ax + s - HANDLE_PX / 2} y={ay + s - HANDLE_PX / 2}
                width={HANDLE_PX} height={HANDLE_PX} rx="1"
                fill="#fff" stroke="#999" strokeWidth="1"
                style={{ cursor: 'se-resize' }}
                onMouseDown={(e) => handleStampResizeMouseDown(e, ann)}
              />
            </g>
          );
        }

        if (ann.type === 'cross') {
          const s = (stampResizeDrag?.id === ann.id ? stampResizeDrag.liveSize : ann.size) * width;
          return (
            <g key={ann.id} style={{ cursor: 'grab' }} onMouseDown={(e) => handleAnnotationMouseDown(e, ann)}>
              <rect x={ax} y={ay} width={s} height={s} fill="transparent" />
              <line x1={ax} y1={ay} x2={ax + s} y2={ay + s}
                stroke="#000" strokeWidth={Math.max(2, s * 0.07)} strokeLinecap="round" />
              <line x1={ax + s} y1={ay} x2={ax} y2={ay + s}
                stroke="#000" strokeWidth={Math.max(2, s * 0.07)} strokeLinecap="round" />
              <text x={ax + s} y={ay} fontSize="10" fill="#aaa" textAnchor="end"
                style={{ cursor: 'pointer' }}
                className={styles.removeHandle}
                onClick={(e) => { e.stopPropagation(); onRemove(ann.id); }}>✕</text>
              <rect
                x={ax + s - HANDLE_PX / 2} y={ay + s - HANDLE_PX / 2}
                width={HANDLE_PX} height={HANDLE_PX} rx="1"
                fill="#fff" stroke="#999" strokeWidth="1"
                style={{ cursor: 'se-resize' }}
                onMouseDown={(e) => handleStampResizeMouseDown(e, ann)}
              />
            </g>
          );
        }

        return null;
      })}

      {preview && (
        <rect x={preview.x} y={preview.y} width={preview.w} height={preview.h}
          fill="white" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 3" />
      )}

      {editingText && (
        <foreignObject x={editingText.x * width} y={editingText.y * height} width="240" height="40">
          <input
            // @ts-expect-error — xmlns needed for foreignObject
            xmlns="http://www.w3.org/1999/xhtml"
            autoFocus
            className={styles.textInput}
            placeholder="Type here…"
            onBlur={(e) => commitText(e.target.value, editingText.x, editingText.y)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitText(e.currentTarget.value, editingText.x, editingText.y);
              if (e.key === 'Escape') setEditingText(null);
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </foreignObject>
      )}
    </svg>
  );
}
