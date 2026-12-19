"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  X,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  RotateCcw,
} from "lucide-react";
import Image from "next/image";
import { cn, safeUrl } from "@/lib/utils";
import type { CertificateItem } from "@/lib/content";

const CertificatePdfViewer = dynamic(
  () => import("@/components/CertificatePdfViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-48 items-center justify-center gap-3 text-muted-foreground">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-foreground" />
        <span className="eyebrow">Loading PDF…</span>
      </div>
    ),
  }
);

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2.5;
const ZOOM_STEP = 0.25;
const ZOOM_DEFAULT = 1;

interface CertificateModalProps {
  certificate: CertificateItem;
  onClose: () => void;
}

function getFileKind(file: string): "pdf" | "image" {
  return /\.pdf$/i.test(file) ? "pdf" : "image";
}

function ControlButton({
  className,
  label,
  ...props
}: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35",
        className
      )}
      {...props}
    />
  );
}

export default function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  const file = certificate.file;
  const kind = file ? getFileKind(file) : "image";
  const fileUrl = file ? safeUrl(file) : "";

  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<Element | null>(null);

  const [zoom, setZoom] = useState(ZOOM_DEFAULT);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);

  useEffect(() => {
    previouslyFocused.current = document.activeElement;
    document.body.style.overflow = "hidden";
    const panel = panelRef.current;
    const focusable = panel?.querySelector<HTMLElement>("[data-autofocus]");
    focusable?.focus();
    return () => {
      document.body.style.overflow = "";
      if (previouslyFocused.current instanceof HTMLElement) {
        previouslyFocused.current.focus();
      }
    };
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusables = panel.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const goToPage = useCallback(
    (next: number) => {
      setPageNumber(Math.min(Math.max(next, 1), Math.max(numPages, 1)));
    },
    [numPages]
  );

  const isPdf = kind === "pdf";
  const hasMultiplePages = isPdf && numPages > 1;

  return (
    <motion.div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onKeyDown={handleKeyDown}
      // The page behind must not glide while the pointer is over the dialog.
      data-lenis-prevent
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6"
    >
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/70"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative flex w-full max-w-3xl md:max-w-4xl max-h-[92vh] flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl shadow-black/40"
      >
        {/* Title bar */}
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
          <h3 id="cert-modal-title" className="min-w-0 truncate text-base font-semibold tracking-[-0.02em]">
            {certificate.title}
          </h3>
          <div className="flex shrink-0 items-center gap-1">
            {fileUrl && (
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-draw mr-2 inline-flex items-center gap-1.5 py-2 text-sm font-medium"
              >
                <ExternalLink size={15} strokeWidth={1.75} />
                <span className="hidden sm:inline">Open in new tab</span>
              </a>
            )}
            <button
              type="button"
              data-autofocus
              onClick={onClose}
              aria-label="Close certificate preview"
              className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
            >
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-1 sm:px-4">
          <div className="flex items-center gap-2">
            <span className="eyebrow inline-flex items-center gap-1.5 px-2 text-foreground">
              {isPdf ? <FileText size={13} /> : <ImageIcon size={13} />}
              {isPdf ? "PDF" : "Image"}
            </span>
            {isPdf && (
              <div className="flex items-center gap-0.5">
                <ControlButton
                  label="Previous page"
                  disabled={!hasMultiplePages || pageNumber <= 1}
                  onClick={() => goToPage(pageNumber - 1)}
                >
                  <ChevronLeft size={18} strokeWidth={1.75} />
                </ControlButton>
                <span className="min-w-16 text-center font-mono text-xs text-muted-foreground">
                  {numPages > 0 ? `${pageNumber} / ${numPages}` : "…"}
                </span>
                <ControlButton
                  label="Next page"
                  disabled={!hasMultiplePages || pageNumber >= numPages}
                  onClick={() => goToPage(pageNumber + 1)}
                >
                  <ChevronRight size={18} strokeWidth={1.75} />
                </ControlButton>
              </div>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            <ControlButton
              label="Zoom out"
              disabled={zoom <= ZOOM_MIN}
              onClick={() => setZoom((z) => Math.max(ZOOM_MIN, +(z - ZOOM_STEP).toFixed(2)))}
            >
              <ZoomOut size={18} strokeWidth={1.75} />
            </ControlButton>
            <span className="min-w-11 text-center font-mono text-xs text-muted-foreground">
              {Math.round(zoom * 100)}%
            </span>
            <ControlButton
              label="Zoom in"
              disabled={zoom >= ZOOM_MAX}
              onClick={() => setZoom((z) => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2)))}
            >
              <ZoomIn size={18} strokeWidth={1.75} />
            </ControlButton>
            <ControlButton
              label="Reset zoom"
              disabled={zoom === ZOOM_DEFAULT}
              onClick={() => setZoom(ZOOM_DEFAULT)}
            >
              <RotateCcw size={16} strokeWidth={1.75} />
            </ControlButton>
          </div>
        </div>

        {/* Viewer */}
        <div className="flex-1 overflow-auto bg-wash p-4 sm:p-6">
          {!file ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center text-muted-foreground">
              <p className="text-sm">This certificate has no document attached yet.</p>
            </div>
          ) : isPdf ? (
            <CertificatePdfViewer
              file={fileUrl}
              zoom={zoom}
              pageNumber={pageNumber}
              onDocumentLoad={(loadedNumPages) => {
                setNumPages(loadedNumPages);
                setPageNumber(1);
              }}
            />
          ) : (
            <div className="flex justify-center">
              <Image
                src={fileUrl}
                alt={certificate.title}
                width={1200}
                height={1600}
                unoptimized
                style={{ zoom }}
                className="h-auto w-auto max-w-full object-contain"
              />
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}