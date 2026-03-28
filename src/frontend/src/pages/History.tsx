import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  CheckCircle,
  ChevronRight,
  FileText,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { AnalysisResult, Resume } from "../backend.d";
import { CircularProgress } from "../components/CircularProgress";
import {
  useDeleteResumeMutation,
  useMyAnalyses,
  useMyResumes,
} from "../hooks/useQueries";

export function History() {
  const { data: resumes, isLoading: resumesLoading } = useMyResumes();
  const { data: analyses, isLoading: analysesLoading } = useMyAnalyses();
  const deleteResume = useDeleteResumeMutation();
  const [selectedId, setSelectedId] = useState<bigint | null>(null);

  const isLoading = resumesLoading || analysesLoading;

  const getAnalysisForResume = (resumeId: bigint): AnalysisResult | undefined =>
    analyses?.find((a) => a.resumeId === resumeId);

  const handleDelete = async (resume: Resume) => {
    if (!confirm(`Delete "${resume.filename}"? This cannot be undone.`)) return;
    try {
      await deleteResume.mutateAsync(resume.id);
      toast.success("Resume deleted");
      if (selectedId === resume.id) setSelectedId(null);
    } catch {
      toast.error("Failed to delete resume");
    }
  };

  const selectedResume = resumes?.find((r) => r.id === selectedId);
  const selectedAnalysis = selectedId ? getAnalysisForResume(selectedId) : null;

  const scoreColor = (score: number) =>
    score >= 75 ? "#22C55E" : score >= 50 ? "#F59E0B" : "#EF4444";

  if (isLoading) {
    return (
      <div className="p-6 space-y-4" data-ocid="history.loading_state">
        <Skeleton className="h-8 w-40" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 space-y-6"
    >
      <div>
        <h2
          className="text-2xl font-display font-bold"
          style={{ color: "oklch(0.15 0.03 254)" }}
        >
          Resume History
        </h2>
        <p className="text-muted-foreground mt-1">
          All your uploaded resumes and their analysis results.
        </p>
      </div>

      {!resumes || resumes.length === 0 ? (
        <div
          className="bg-card border border-border rounded-xl p-12 text-center"
          data-ocid="history.empty_state"
        >
          <FileText
            className="w-12 h-12 mx-auto mb-4"
            style={{ color: "oklch(0.51 0.044 248)" }}
          />
          <h3 className="font-display font-semibold text-lg">No Resumes Yet</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Upload your first resume to get started.
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Resume List */}
          <div className="lg:col-span-2 space-y-2" data-ocid="history.list">
            {resumes.map((resume, i) => {
              const analysis = getAnalysisForResume(resume.id);
              const score = analysis ? Number(analysis.overallScore) : 0;
              const isSelected = selectedId === resume.id;

              return (
                <motion.div
                  key={String(resume.id)}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  data-ocid={`history.item.${i + 1}`}
                >
                  <button
                    type="button"
                    className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? "border-primary bg-secondary shadow-card"
                        : "border-border bg-card hover:border-primary/50 hover:shadow-card"
                    }`}
                    onClick={() => setSelectedId(isSelected ? null : resume.id)}
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{
                        background: isSelected
                          ? "oklch(0.53 0.19 264)"
                          : "oklch(0.95 0.018 257)",
                      }}
                    >
                      <FileText
                        className="w-4 h-4"
                        style={{
                          color: isSelected ? "white" : "oklch(0.53 0.19 264)",
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">
                        {resume.filename}
                      </div>
                      {analysis && (
                        <div className="flex items-center gap-2 mt-0.5">
                          <span
                            className="text-xs font-medium"
                            style={{ color: scoreColor(score) }}
                          >
                            Score: {score}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {analysis.atsRating} ATS
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {analysis && (
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                          style={{
                            background: `${scoreColor(Number(analysis.overallScore))}22`,
                            color: scoreColor(Number(analysis.overallScore)),
                          }}
                        >
                          {Number(analysis.overallScore)}
                        </div>
                      )}
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${isSelected ? "rotate-90" : ""}`}
                        style={{ color: "oklch(0.51 0.044 248)" }}
                      />
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Detail View */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {selectedResume && selectedAnalysis ? (
                <motion.div
                  key={String(selectedId)}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  className="bg-card border border-border rounded-xl p-5 shadow-card space-y-5"
                  data-ocid="history.detail.panel"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-display font-bold text-lg">
                        {selectedResume.filename}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        Uploaded analysis
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(selectedResume)}
                      data-ocid="history.delete_button"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Score cards */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-background">
                      <CircularProgress
                        value={Number(selectedAnalysis.overallScore)}
                        size={64}
                        strokeWidth={6}
                        color={scoreColor(
                          Number(selectedAnalysis.overallScore),
                        )}
                        label={`${selectedAnalysis.overallScore}`}
                      />
                      <span className="text-xs text-muted-foreground text-center">
                        Overall Score
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-background">
                      <div className="h-16 flex items-center">
                        <span
                          className="text-2xl font-display font-bold"
                          style={{
                            color:
                              selectedAnalysis.atsRating === "High"
                                ? "#22C55E"
                                : selectedAnalysis.atsRating === "Medium"
                                  ? "#F59E0B"
                                  : "#EF4444",
                          }}
                        >
                          {selectedAnalysis.atsRating}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground text-center">
                        ATS Rating
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-background">
                      <CircularProgress
                        value={Number(selectedAnalysis.skillsMatchPercent)}
                        size={64}
                        strokeWidth={6}
                        color="#2F6FED"
                        label={`${selectedAnalysis.skillsMatchPercent}%`}
                      />
                      <span className="text-xs text-muted-foreground text-center">
                        Skills Match
                      </span>
                    </div>
                  </div>

                  {/* Skills */}
                  {selectedAnalysis.skills.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-sm mb-2">
                        Detected Skills
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedAnalysis.skills.map((skill) => (
                          <Badge
                            key={skill}
                            className="text-xs"
                            style={{
                              background: "oklch(0.95 0.018 257)",
                              color: "oklch(0.53 0.19 264)",
                              border: "none",
                            }}
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Formatting Tips */}
                  {selectedAnalysis.formattingTips.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-sm mb-2">
                        Improvement Suggestions
                      </h4>
                      <div className="space-y-2">
                        {selectedAnalysis.formattingTips.map((tip) => (
                          <div
                            key={tip.slice(0, 40)}
                            className="flex gap-2 text-sm"
                          >
                            <AlertCircle
                              className="w-4 h-4 mt-0.5 flex-shrink-0"
                              style={{ color: "#F59E0B" }}
                            />
                            <span className="text-muted-foreground">{tip}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedAnalysis.formattingTips.length === 0 && (
                    <div className="flex gap-2 text-sm">
                      <CheckCircle
                        className="w-4 h-4 mt-0.5"
                        style={{ color: "#22C55E" }}
                      />
                      <span className="text-muted-foreground">
                        Excellent formatting! No major issues found.
                      </span>
                    </div>
                  )}
                </motion.div>
              ) : selectedResume && !selectedAnalysis ? (
                <motion.div
                  key="no-analysis"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-card border border-border rounded-xl p-8 text-center"
                >
                  <p className="text-muted-foreground">
                    No analysis found for this resume.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-card border border-dashed border-border rounded-xl p-12 text-center"
                >
                  <FileText
                    className="w-10 h-10 mx-auto mb-3"
                    style={{ color: "oklch(0.51 0.044 248)" }}
                  />
                  <p className="text-muted-foreground text-sm">
                    Select a resume to view its analysis details.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </motion.div>
  );
}
