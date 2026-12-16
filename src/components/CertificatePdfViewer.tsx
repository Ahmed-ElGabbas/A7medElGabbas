"use client";

import { Document, Page, pdfjs } from "react-pdf";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { ExternalLink } from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

interface CertificatePdfViewerProps {
  file: string;
  zoom: number;
  pageNumber: number;
  onDocumentLoad: (numPages: number) => void;
}

export default function CertificatePdfViewer({
  file,
  zoom,
  pageNumber,
  onDocumentLoad,
}: CertificatePdfViewerProps) {
  return (
    <Document
      file={file}
      onLoadSuccess={(pdf: PDFDocumentProxy) => onDocumentLoad(pdf.numPages)}
      loading={
        <div className="flex min-h-48 items-center justify-center gap-3 text-muted-foreground">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-foreground" />
          <span className="eyebrow">Loading PDF…</span>
        </div>
      }
      error={
        <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center text-muted-foreground">
          <p className="text-sm">Failed to render this PDF.</p>
          <a
            href={file}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4"
          >
            <ExternalLink size={12} /> Open in new tab
          </a>
        </div>
      }
      noData={
        <div className="flex min-h-48 items-center justify-center text-muted-foreground">
          <p className="text-sm">No PDF file specified.</p>
        </div>
      }
      className="flex justify-center"
    >
      <Page
        pageNumber={pageNumber}
        scale={zoom}
        renderTextLayer={false}
        renderAnnotationLayer={false}
        className="border border-border"
      />
    </Document>
  );
}