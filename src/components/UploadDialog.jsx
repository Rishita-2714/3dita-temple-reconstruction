import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { AnimatePresence, motion } from "framer-motion";
import { CloudUpload, X } from "lucide-react";
import toast from "react-hot-toast";

function formatFileSize(size) {
  if (!size) {
    return "0 KB";
  }

  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(
    Math.floor(Math.log(size) / Math.log(1024)),
    units.length - 1,
  );
  const value = size / 1024 ** exponent;
  return `${value.toFixed(value >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

function getFormatLabel(fileName = "") {
  const extension = fileName.split(".").pop()?.toUpperCase();
  if (extension === "PLY" || extension === "OBJ") {
    return `.${extension}`;
  }

  return "UNKNOWN";
}

function MandalaWatermark() {
  return (
    <svg
      viewBox="0 0 300 300"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g stroke="#B8860B" strokeWidth="1.2">
        <circle cx="150" cy="150" r="28" />
        <circle cx="150" cy="150" r="52" />
        <circle cx="150" cy="150" r="78" />
        <circle cx="150" cy="150" r="106" />
        {Array.from({ length: 12 }, (_, index) => {
          const angle = (index * Math.PI) / 6;
          const x = 150 + Math.cos(angle) * 78;
          const y = 150 + Math.sin(angle) * 78;

          return (
            <ellipse
              key={index}
              cx={x}
              cy={y}
              rx="12"
              ry="28"
              transform={`rotate(${index * 30} ${x} ${y})`}
            />
          );
        })}
      </g>
    </svg>
  );
}

export default function UploadDialog({ isOpen, onClose, onSubmit }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles) => {
      const [file] = acceptedFiles;
      if (file) {
        setSelectedFile(file);
        toast.success("Scan file accepted.");
      }
    },
    [],
  );

  const onDropRejected = useCallback((fileRejections) => {
    const message =
      fileRejections[0]?.errors[0]?.message ||
      "Please upload a valid .ply or .obj file.";
    toast.error(message);
  }, []);

  const { getRootProps, getInputProps, isDragActive, fileRejections } =
    useDropzone({
      onDrop,
      onDropRejected,
      multiple: false,
      accept: {
        "model/ply": [".ply"],
        "model/obj": [".obj"],
        "text/plain": [".obj"],
        "application/octet-stream": [".ply", ".obj"],
      },
    });

  const rejectionMessage = fileRejections[0]?.errors[0]?.message;
  const formatLabel = selectedFile ? getFormatLabel(selectedFile.name) : "";

  const handleSubmit = async () => {
    if (!selectedFile) {
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit(selectedFile);
      setSelectedFile(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 48 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 36 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative w-full max-w-lg overflow-hidden rounded-xl border border-[#B8860B] bg-[#1A0A2E] p-6 shadow-[0_20px_80px_rgba(0,0,0,0.45)]"
          >
            <div className="pointer-events-none absolute inset-0 opacity-[0.05]">
              <MandalaWatermark />
            </div>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(circle_at_top,rgba(184,134,11,0.16),transparent_70%)]" />

            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 z-10 rounded-full p-2 text-[#B8860B] transition hover:bg-[#B8860B]/10"
              aria-label="Close upload dialog"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative space-y-6">
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.32em] text-[#B8860B]/80">
                  Temple Scan Intake
                </p>
                <h2 className="font-serif text-3xl text-[#B8860B]">
                  Upload Temple Scan
                </h2>
                <p className="text-sm leading-7 text-[#FFF8F0]/72">
                  Add a `.ply` or `.obj` reconstruction source file to begin AI
                  restoration and synchronized visualization.
                </p>
              </div>

              <div
                {...getRootProps()}
                className={`cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition ${
                  isDragActive
                    ? "border-[#B8860B] bg-[#B8860B]/10 shadow-[0_0_30px_rgba(184,134,11,0.32)]"
                    : "border-[#B8860B]/60 bg-white/5 hover:border-[#B8860B] hover:shadow-[0_0_24px_rgba(184,134,11,0.22)]"
                }`}
              >
                <input {...getInputProps()} />
                <div className="mx-auto flex max-w-md flex-col items-center gap-4">
                  <div className="rounded-full border border-[#B8860B]/40 bg-[#B8860B]/10 p-4 text-[#B8860B]">
                    <CloudUpload className="h-8 w-8" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-lg font-medium text-[#FFF8F0]">
                      {isDragActive
                        ? "Release to place the scan"
                        : "Drop .ply or .obj file here"}
                    </p>
                    <p className="text-sm text-[#FFF8F0]/58">
                      or click to browse from your device
                    </p>
                  </div>
                </div>
              </div>

              {rejectionMessage ? (
                <p className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                  {rejectionMessage}
                </p>
              ) : null}

              {selectedFile ? (
                <div className="rounded-xl border border-[#B8860B]/30 bg-white/5 px-5 py-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-[#B8860B]/78">
                    Selected File
                  </p>
                  <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <p
                        className="text-sm text-[#FFF8F0]"
                        style={{ fontFamily: '"Courier New", monospace' }}
                      >
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-[#FFF8F0]/62">
                        {formatFileSize(selectedFile.size)}
                      </p>
                    </div>
                    <span className="inline-flex w-fit rounded-full bg-[#FF6B35]/18 px-3 py-1 text-xs font-semibold tracking-[0.2em] text-[#FF6B35]">
                      {formatLabel}
                    </span>
                  </div>
                </div>
              ) : null}

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!selectedFile || isSubmitting}
                  onClick={handleSubmit}
                  className="rounded-full bg-[#FF6B35] px-6 py-3 text-sm font-semibold text-[#FFF8F0] transition disabled:cursor-not-allowed disabled:opacity-40 enabled:hover:shadow-[0_0_28px_rgba(255,107,53,0.35)]"
                >
                  {isSubmitting
                    ? "Reconstructing..."
                    : "Reconstruct Temple Part"}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
