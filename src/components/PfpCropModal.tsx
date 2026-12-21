import { useState, useRef, useEffect, type PointerEvent } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Check } from 'lucide-react';

type CropAspect = 'portrait' | 'square' | 'circle';

interface PfpCropModalProps {
  imageSrc: string | null;
  onCancel: () => void;
  onConfirm: (croppedDataUrl: string) => void;
}

const FRAME_DIMS: Record<CropAspect, { w: number; h: number }> = {
  portrait: { w: 260, h: 300 },
  square: { w: 280, h: 280 },
  circle: { w: 280, h: 280 },
};

export function PfpCropModal({ imageSrc, onCancel, onConfirm }: PfpCropModalProps) {
  const [aspect, setAspect] = useState<CropAspect>('portrait');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [naturalSize, setNaturalSize] = useState({ w: 1, h: 1 });
  const [dragging, setDragging] = useState(false);

  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!imageSrc) return;
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      setNaturalSize({
        w: img.naturalWidth || 400,
        h: img.naturalHeight || 400,
      });
    };
    img.src = imageSrc;
  }, [imageSrc]);

  if (!imageSrc) return null;

  const frame = FRAME_DIMS[aspect];
  const baseScale = Math.max(frame.w / naturalSize.w, frame.h / naturalSize.h);
  const effectiveScale = baseScale * zoom;
  const displayW = naturalSize.w * effectiveScale;
  const displayH = naturalSize.h * effectiveScale;

  const clampOffset = (nx: number, ny: number) => {
    const maxX = Math.max(0, (displayW - frame.w) / 2);
    const maxY = Math.max(0, (displayH - frame.h) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, nx)),
      y: Math.min(maxY, Math.max(-maxY, ny)),
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(clampOffset(dragStartRef.current.ox + dx, dragStartRef.current.oy + dy));
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleZoomChange = (nextZoom: number) => {
    const clampedZoom = Math.min(3, Math.max(1, nextZoom));
    const nextScale = baseScale * clampedZoom;
    const nextW = naturalSize.w * nextScale;
    const nextH = naturalSize.h * nextScale;
    const maxX = Math.max(0, (nextW - frame.w) / 2);
    const maxY = Math.max(0, (nextH - frame.h) / 2);
    setZoom(clampedZoom);
    setOffset((prev) => ({
      x: Math.min(maxX, Math.max(-maxX, prev.x)),
      y: Math.min(maxY, Math.max(-maxY, prev.y)),
    }));
  };

  const handleApplyCrop = () => {
    const img = imgRef.current;
    if (!img) return;

    const outScale = 2.5;
    const outW = Math.round(frame.w * outScale);
    const outH = Math.round(frame.h * outScale);

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Map frame coordinates back into natural image coordinates
    const imgLeftInFrame = frame.w / 2 - displayW / 2 + offset.x;
    const imgTopInFrame = frame.h / 2 - displayH / 2 + offset.y;

    const sx = -imgLeftInFrame / effectiveScale;
    const sy = -imgTopInFrame / effectiveScale;
    const sWidth = frame.w / effectiveScale;
    const sHeight = frame.h / effectiveScale;

    ctx.clearRect(0, 0, outW, outH);
    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, outW, outH);

    try {
      onConfirm(canvas.toDataURL('image/png'));
    } catch {
      // Fallback if external image taints canvas
      onConfirm(imageSrc);
    }
  };

  return (
    <div className="crop-modal-backdrop" onClick={onCancel}>
      <div
        className="crop-modal"
        role="dialog"
        aria-label="Crop Profile Picture"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="crop-modal-header">
          <div>
            <h3 className="crop-modal-title">Crop Profile Picture</h3>
            <p className="crop-modal-subtitle">Drag to reposition and zoom to frame</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            aria-label="Close cropper"
          >
            <X size={18} />
          </button>
        </div>

        <div className="segmented-control">
          {(
            [
              ['portrait', 'Portrait (Hero)'],
              ['square', 'Square (1:1)'],
              ['circle', 'Circle'],
            ] as [CropAspect, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`seg-btn ${aspect === key ? 'active' : ''}`}
              onClick={() => {
                setAspect(key);
                setOffset({ x: 0, y: 0 });
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="crop-stage">
          <div
            className={`crop-frame ${aspect === 'circle' ? 'is-circle' : ''}`}
            style={{ width: frame.w, height: frame.h }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <img
              src={imageSrc}
              alt="Crop preview"
              draggable={false}
              className="crop-image"
              style={{
                width: displayW,
                height: displayH,
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }}
            />
            <div className="crop-grid-overlay" aria-hidden="true" />
          </div>
        </div>

        <div className="crop-controls">
          <button
            type="button"
            className="icon-btn"
            aria-label="Zoom out"
            onClick={() => handleZoomChange(zoom - 0.15)}
          >
            <ZoomOut size={16} />
          </button>
          <input
            type="range"
            min={1}
            max={3}
            step={0.02}
            value={zoom}
            aria-label="Zoom level"
            className="crop-zoom-slider"
            onChange={(e) => handleZoomChange(Number(e.target.value))}
          />
          <button
            type="button"
            className="icon-btn"
            aria-label="Zoom in"
            onClick={() => handleZoomChange(zoom + 0.15)}
          >
            <ZoomIn size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Reset crop"
            title="Reset"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
          >
            <RotateCcw size={15} />
          </button>
        </div>

        <div className="crop-modal-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleApplyCrop}>
            <Check size={15} />
            <span>Apply Crop</span>
          </button>
        </div>
      </div>
    </div>
  );
}
