import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { HttpAgent } from "@icp-sdk/core/agent";
import { CheckCircle, FileText, Loader2, Upload, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { loadConfig } from "../config";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useSaveAnalysisMutation,
  useSaveResumeMutation,
} from "../hooks/useQueries";
import { StorageClient } from "../utils/StorageClient";
import { analyzeResume, extractTextFromFile } from "../utils/resumeAnalyzer";

interface UploadResumeProps {
  onNavigate: (page: string) => void;
}

type UploadState =
  | "idle"
  | "extracting"
  | "uploading"
  | "analyzing"
  | "saving"
  | "done"
  | "error";

const STATE_LABELS: Record<UploadState, string> = {
  idle: "",
  extracting: "Extracting text from file...",
  uploading: "Uploading to secure storage...",
  analyzing: "Analyzing your resume...",
  saving: "Saving results...",
  done: "Analysis complete!",
  error: "Something went wrong.",
};

export function UploadResume({ onNavigate }: UploadResumeProps) {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { identity } = useInternetIdentity();
  const saveResume = useSaveResumeMutation();
  const saveAnalysis = useSaveAnalysisMutation();

  const handleFile = useCallback((file: File) => {
    if (
      !file.type.includes("pdf") &&
      !file.type.includes("text") &&
      !file.name.endsWith(".txt") &&
      !file.name.endsWith(".pdf")
    ) {
      toast.error("Please upload a PDF or .txt file");
      return;
    }
    setSelectedFile(file);
    setUploadState("idle");
    setUploadProgress(0);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => setDragOver(false), []);

  const handleAnalyze = async () => {
    if (!selectedFile || !identity) return;

    try {
      // Step 1: Extract text
      setUploadState("extracting");
      const resumeText = await extractTextFromFile(selectedFile);

      // Step 2: Upload to blob storage
      setUploadState("uploading");
      const config = await loadConfig();
      const httpAgent = new HttpAgent({
        identity,
        host: config.backend_host,
      });
      const storageClient = new StorageClient(
        config.bucket_name,
        config.storage_gateway_url,
        config.backend_canister_id,
        config.project_id,
        httpAgent,
      );
      const fileBytes = new Uint8Array(await selectedFile.arrayBuffer());
      const { hash } = await storageClient.putFile(fileBytes, (pct) =>
        setUploadProgress(pct),
      );

      // Step 3: Save resume to backend
      setUploadState("analyzing");
      const resumeId = await saveResume.mutateAsync({
        filename: selectedFile.name,
        blobId: hash,
        resumeText,
      });

      // Step 4: Analyze
      const analysis = analyzeResume(resumeText);

      // Step 5: Save analysis
      setUploadState("saving");
      await saveAnalysis.mutateAsync({
        resumeId,
        overallScore: analysis.overallScore,
        skills: analysis.skills,
        formattingTips: analysis.formattingTips,
        atsRating: analysis.atsRating,
        skillsMatchPercent: analysis.skillsMatchPercent,
      });

      setUploadState("done");
      toast.success("Resume analyzed successfully!");
      setTimeout(() => onNavigate("dashboard"), 1500);
    } catch (err) {
      console.error(err);
      setUploadState("error");
      toast.error(
        err instanceof Error ? err.message : "Upload failed. Please try again.",
      );
    }
  };

  const isProcessing = [
    "extracting",
    "uploading",
    "analyzing",
    "saving",
  ].includes(uploadState);

  const progressValue =
    uploadState === "extracting"
      ? 15
      : uploadState === "uploading"
        ? 15 + uploadProgress * 0.5
        : uploadState === "analyzing"
          ? 75
          : uploadState === "saving"
            ? 90
            : uploadState === "done"
              ? 100
              : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 max-w-2xl mx-auto"
    >
      <div className="mb-6">
        <h2
          className="text-2xl font-display font-bold"
          style={{ color: "oklch(0.15 0.03 254)" }}
        >
          Upload Resume
        </h2>
        <p className="text-muted-foreground mt-1">
          Upload your resume to get instant AI-powered analysis and scoring.
        </p>
      </div>

      {/* Drop zone */}
      <button
        type="button"
        tabIndex={0}
        data-ocid="upload.dropzone"
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer ${
          dragOver
            ? "border-primary bg-secondary"
            : selectedFile
              ? "border-success bg-green-50"
              : "border-border bg-card hover:border-primary hover:bg-secondary/50"
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          data-ocid="upload.upload_button"
        />

        <AnimatePresence mode="wait">
          {selectedFile ? (
            <motion.div
              key="file"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto"
                style={{ background: "oklch(0.95 0.05 152)" }}
              >
                <FileText className="w-7 h-7" style={{ color: "#22C55E" }} />
              </div>
              <div>
                <p className="font-semibold">{selectedFile.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                type="button"
                className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 mx-auto"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                  setUploadState("idle");
                }}
              >
                <X className="w-3 h-3" /> Remove
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto"
                style={{ background: "oklch(0.95 0.018 257)" }}
              >
                <Upload
                  className="w-7 h-7"
                  style={{ color: "oklch(0.53 0.19 264)" }}
                />
              </div>
              <div>
                <p className="font-semibold">Drop your resume here</p>
                <p className="text-sm text-muted-foreground mt-1">
                  or click to browse files
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Supports PDF and .txt files
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      {/* Progress */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 bg-card border border-border rounded-xl p-4 space-y-2"
            data-ocid="upload.loading_state"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{STATE_LABELS[uploadState]}</span>
              <span className="text-muted-foreground">
                {Math.round(progressValue)}%
              </span>
            </div>
            <Progress value={progressValue} className="h-2" />
          </motion.div>
        )}
        {uploadState === "done" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mt-4 bg-card border rounded-xl p-4 flex items-center gap-3"
            style={{
              borderColor: "#22C55E",
              background: "oklch(0.97 0.02 152)",
            }}
            data-ocid="upload.success_state"
          >
            <CheckCircle className="w-5 h-5" style={{ color: "#22C55E" }} />
            <span className="text-sm font-medium">
              Analysis complete! Redirecting to dashboard...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="mt-6 flex gap-3">
        <Button
          data-ocid="upload.submit_button"
          className="flex-1 h-11 text-base font-semibold rounded-xl gap-2"
          disabled={!selectedFile || isProcessing || uploadState === "done"}
          onClick={handleAnalyze}
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Processing...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" /> Analyze Resume
            </>
          )}
        </Button>
        <Button
          variant="outline"
          className="rounded-xl"
          onClick={() => onNavigate("dashboard")}
          data-ocid="upload.cancel_button"
        >
          Cancel
        </Button>
      </div>
    </motion.div>
  );
}
