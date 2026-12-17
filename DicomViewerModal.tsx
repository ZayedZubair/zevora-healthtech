import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Contrast,
  Download,
  RotateCw,
  RotateCcw,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
} from 'lucide-react';
import { Doctor, ImagingRecord, Patient } from '../types/zevora';

interface DicomViewerModalProps {
  scan: ImagingRecord | null;
  allScans?: ImagingRecord[];
  patient?: Patient;
  doctor?: Doctor;
  onClose: () => void;
  onSelectScan?: (scan: ImagingRecord) => void;
}

export const DicomViewerModal: React.FC<DicomViewerModalProps> = ({
  scan,
  allScans = [],
  patient,
  doctor,
  onClose,
  onSelectScan,
}) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [inverted, setInverted] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    setZoom(1);
    setRotation(0);
    setInverted(false);
    setHighContrast(false);
  }, [scan?.id]);

  useEffect(() => {
    if (!scan) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scan, onClose]);

  if (!scan) return null;

  const currentIndex = allScans.findIndex((s) => s.id === scan.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < allScans.length - 1;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = scan.imageUrl;
    link.download = `ZEVORA-${scan.id}-${scan.modality}-${scan.patientId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Diagnostic Imaging Viewer: ${scan.studyTitle}`}
    >
      <div className="bg-[#121413] text-[#F4F3EE] w-full max-w-6xl max-h-[92vh] rounded-xl border border-[#2D312E] overflow-hidden flex flex-col shadow-2xl">
        {/* Top Viewer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#181B19] border-b border-[#2A2E2B]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-xs px-2 py-1 rounded bg-[#252A27] text-[#C8D6CD] border border-[#38403B] shrink-0">
              {scan.modality} · {scan.id}
            </span>
            <h2 className="text-sm md:text-base font-semibold truncate">
              {scan.studyTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wide text-amber-300 bg-amber-950/60 border border-amber-800/60 px-2.5 py-1 rounded">
              <AlertTriangle className="w-3.5 h-3.5" />
              DEMONSTRATION DATA – NOT A REAL PATIENT RECORD
            </span>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-[#B5BBB7] hover:text-white hover:bg-[#272C29] transition-colors cursor-pointer"
              aria-label="Close imaging viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Demo Warning */}
        <div className="sm:hidden px-4 py-1.5 bg-amber-950/70 border-b border-amber-900/50 text-[11px] font-mono text-amber-200 text-center">
          DEMONSTRATION DATA – NOT A REAL PATIENT RECORD
        </div>

        {/* Main Viewer Body */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* Left: Radiology Viewport + Toolbar */}
          <div className="flex-1 flex flex-col bg-[#080909] min-h-[340px] relative">
            <div className="flex-1 overflow-auto flex items-center justify-center p-4 relative">
              <img
                src={scan.imageUrl}
                alt={`${scan.studyTitle} synthetic diagnostic scan`}
                referrerPolicy="no-referrer"
                style={{
                  transform: `scale(${zoom}) rotate(${rotation}deg)`,
                  filter: `${inverted ? 'invert(1) ' : ''}${
                    highContrast ? 'contrast(1.28) brightness(1.06)' : ''
                  }`,
                }}
                className="max-h-[58vh] w-auto object-contain transition-transform duration-150 select-none rounded"
              />

              {/* Subtle Corner DICOM Overlay */}
              <div className="pointer-events-none absolute top-3 left-3 text-[11px] font-mono text-[#A6B0AA]/80 space-y-0.5">
                <div>{patient ? `${patient.fullName} · ${patient.id}` : scan.patientId}</div>
                <div>{scan.sliceInfo}</div>
              </div>
              <div className="pointer-events-none absolute bottom-3 right-3 text-[11px] font-mono text-[#A6B0AA]/80 text-right">
                <div>Zoom {(zoom * 100).toFixed(0)}% · Rot {rotation}°</div>
                <div>ZEVORA SYNTHETIC ARCHIVE</div>
              </div>

              {onSelectScan && hasPrev && (
                <button
                  onClick={() => onSelectScan(allScans[currentIndex - 1])}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/15 cursor-pointer"
                  aria-label="Previous scan"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {onSelectScan && hasNext && (
                <button
                  onClick={() => onSelectScan(allScans[currentIndex + 1])}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/15 cursor-pointer"
                  aria-label="Next scan"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Viewport Controls */}
            <div className="px-4 py-2.5 bg-[#151816] border-t border-[#282C29] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-[#222624] hover:bg-[#2E3431] text-[#E5E8E6] cursor-pointer whitespace-nowrap"
                >
                  <ZoomIn className="w-3.5 h-3.5" /> Zoom In
                </button>
                <button
                  onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-[#222624] hover:bg-[#2E3431] text-[#E5E8E6] cursor-pointer whitespace-nowrap"
                >
                  <ZoomOut className="w-3.5 h-3.5" /> Zoom Out
                </button>
                <button
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-[#222624] hover:bg-[#2E3431] text-[#E5E8E6] cursor-pointer whitespace-nowrap"
                >
                  <RotateCw className="w-3.5 h-3.5" /> Rotate 90°
                </button>
                <button
                  onClick={() => setHighContrast((c) => !c)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md cursor-pointer whitespace-nowrap ${
                    highContrast
                      ? 'bg-[#4B6B5A] text-white'
                      : 'bg-[#222624] hover:bg-[#2E3431] text-[#E5E8E6]'
                  }`}
                >
                  <Contrast className="w-3.5 h-3.5" /> Window/Level
                </button>
                <button
                  onClick={() => setInverted((i) => !i)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md cursor-pointer whitespace-nowrap ${
                    inverted
                      ? 'bg-[#4B6B5A] text-white'
                      : 'bg-[#222624] hover:bg-[#2E3431] text-[#E5E8E6]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> Invert
                </button>
                <button
                  onClick={() => {
                    setZoom(1);
                    setRotation(0);
                    setInverted(false);
                    setHighContrast(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-[#222624] hover:bg-[#2E3431] text-[#E5E8E6] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>

              <button
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#4B6B5A] hover:bg-[#3D584A] text-white cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" /> Download Image
              </button>
            </div>
          </div>

          {/* Right: Scan Metadata & Radiology Impression */}
          <aside className="w-full lg:w-88 bg-[#181B19] border-t lg:border-t-0 lg:border-l border-[#2A2E2B] p-5 overflow-y-auto space-y-5">
            {scan.isIllustrativeObstetricDemo && (
              <div className="p-3 rounded-lg bg-amber-950/50 border border-amber-700/60 text-xs text-amber-200 leading-relaxed">
                <strong>Illustrative Obstetric Demo:</strong> Synthetic educational ultrasound visual included solely for product demonstration.
              </div>
            )}

            <div>
              <div className="text-[11px] font-mono text-[#8D9690] mb-1">
                Patient Information
              </div>
              <div className="text-sm font-semibold text-white">
                {patient ? patient.fullName : scan.patientId}
              </div>
              {patient && (
                <div className="text-xs text-[#A6B0AA] mt-0.5 tabular-nums">
                  {patient.id} · {patient.age} yrs · {patient.gender} · Blood {patient.bloodGroup}
                </div>
              )}
            </div>

            <div className="border-t border-[#2A2E2B] pt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#8D9690]">Modality</span>
                <span className="text-[#E5E8E6] font-medium">{scan.modality}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8D9690]">Body Region</span>
                <span className="text-[#E5E8E6] font-medium">{scan.bodyRegion}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8D9690]">Scan Date</span>
                <span className="text-[#E5E8E6] font-mono tabular-nums">{scan.scanDate}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8D9690]">Referring Doctor</span>
                <span className="text-[#E5E8E6] text-right">{doctor ? doctor.name : scan.doctorId}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8D9690]">Imaging Center</span>
                <span className="text-[#E5E8E6] text-right">{scan.imagingCenter}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8D9690]">Acquisition</span>
                <span className="text-[#C8D6CD] font-mono text-right">{scan.sliceInfo}</span>
              </div>
            </div>

            <div className="border-t border-[#2A2E2B] pt-4">
              <div className="text-[11px] font-mono text-[#8D9690] mb-1.5">
                Study Description
              </div>
              <p className="text-xs text-[#D5DBD7] leading-relaxed">
                {scan.description}
              </p>
            </div>

            <div className="border-t border-[#2A2E2B] pt-4">
              <div className="text-[11px] font-mono text-[#8D9690] mb-1.5">
                Radiology Summary (Demo)
              </div>
              <p className="text-xs text-[#E5E8E6] leading-relaxed bg-[#202422] p-3 rounded-lg border border-[#2F3532]">
                {scan.radiologistImpression}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
