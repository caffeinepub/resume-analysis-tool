import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, CheckCircle, TrendingUp, Upload } from "lucide-react";
import { motion } from "motion/react";
import { CircularProgress } from "../components/CircularProgress";
import {
  useMyAnalyses,
  useMyCompatibilityResults,
  useMyResumes,
} from "../hooks/useQueries";

interface DashboardProps {
  onNavigate: (page: string) => void;
}

function ScoreColor(score: number) {
  if (score >= 75) return "#22C55E";
  if (score >= 50) return "#F59E0B";
  return "#EF4444";
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { data: resumes, isLoading: resumesLoading } = useMyResumes();
  const { data: analyses, isLoading: analysesLoading } = useMyAnalyses();
  const { data: compatibilities } = useMyCompatibilityResults();

  const isLoading = resumesLoading || analysesLoading;

  const latestAnalysis =
    analyses && analyses.length > 0
      ? analyses.reduce((a, b) => (a.createdAt > b.createdAt ? a : b))
      : null;

  const overallScore = latestAnalysis ? Number(latestAnalysis.overallScore) : 0;
  const atsScore =
    latestAnalysis?.atsRating === "High"
      ? 90
      : latestAnalysis?.atsRating === "Medium"
        ? 65
        : 35;
  const skillsPercent = latestAnalysis
    ? Number(latestAnalysis.skillsMatchPercent)
    : 0;

  const isEmpty = !resumes || resumes.length === 0;

  if (isLoading) {
    return (
      <div data-ocid="dashboard.loading_state" className="p-6 space-y-6">
        <Skeleton className="h-8 w-56" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 flex flex-col items-center justify-center min-h-[420px]"
        data-ocid="dashboard.empty_state"
      >
        <div className="text-center max-w-md">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
            style={{ background: "oklch(0.95 0.018 257)" }}
          >
            <Upload
              className="w-10 h-10"
              style={{ color: "oklch(0.53 0.19 264)" }}
            />
          </div>
          <h2 className="text-2xl font-display font-bold mb-2">
            No Resumes Yet
          </h2>
          <p className="text-muted-foreground mb-6">
            Upload your first resume to get AI-powered analysis, ATS scoring,
            and job compatibility insights.
          </p>
          <Button
            data-ocid="dashboard.upload.primary_button"
            className="gap-2 rounded-xl"
            onClick={() => onNavigate("upload")}
          >
            <Upload className="w-4 h-4" />
            Upload Your Resume
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 space-y-6"
    >
      {/* Analytics Summary Cards */}
      <div>
        <h2
          className="text-lg font-display font-bold mb-4"
          style={{ color: "oklch(0.15 0.03 254)" }}
        >
          Resume Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Resume Score */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-card border border-border rounded-xl p-5 shadow-card flex items-center gap-5"
            data-ocid="dashboard.score.card"
          >
            <CircularProgress
              value={overallScore}
              size={80}
              strokeWidth={7}
              color={ScoreColor(overallScore)}
              label={`${overallScore}`}
              sublabel="/100"
            />
            <div>
              <div className="text-sm text-muted-foreground">Resume Score</div>
              <div className="text-lg font-bold font-display mt-0.5">
                {overallScore}/100
              </div>
              <Badge
                className="mt-1 text-xs"
                style={{
                  background:
                    overallScore >= 75
                      ? "oklch(0.95 0.05 152)"
                      : overallScore >= 50
                        ? "oklch(0.95 0.05 73)"
                        : "oklch(0.95 0.05 27)",
                  color: ScoreColor(overallScore),
                  border: "none",
                }}
              >
                {overallScore >= 75
                  ? "Excellent"
                  : overallScore >= 50
                    ? "Good"
                    : "Needs Work"}
              </Badge>
            </div>
          </motion.div>

          {/* ATS Compatibility */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-xl p-5 shadow-card flex items-center gap-5"
            data-ocid="dashboard.ats.card"
          >
            <CircularProgress
              value={atsScore}
              size={80}
              strokeWidth={7}
              color="#22C55E"
              label={`${atsScore}%`}
            />
            <div>
              <div className="text-sm text-muted-foreground">
                ATS Compatibility
              </div>
              <div className="text-lg font-bold font-display mt-0.5">
                {latestAnalysis?.atsRating || "—"}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Applicant Tracking System
              </div>
            </div>
          </motion.div>

          {/* Skills Match */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card border border-border rounded-xl p-5 shadow-card flex items-center gap-5"
            data-ocid="dashboard.skills.card"
          >
            <CircularProgress
              value={skillsPercent}
              size={80}
              strokeWidth={7}
              color="#2F6FED"
              label={`${skillsPercent}%`}
            />
            <div>
              <div className="text-sm text-muted-foreground">Skills Match</div>
              <div className="text-lg font-bold font-display mt-0.5">
                {latestAnalysis?.skills.length || 0} Skills
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Detected in resume
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Skills & Formatting */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Skills */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-xl p-5 shadow-card"
          data-ocid="dashboard.skills.panel"
        >
          <h3 className="font-display font-bold text-base mb-4">
            Top Skills Detected
          </h3>
          {latestAnalysis && latestAnalysis.skills.length > 0 ? (
            <div className="space-y-2.5">
              {latestAnalysis.skills.slice(0, 8).map((skill, i) => (
                <div key={skill} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{skill}</span>
                    <span className="text-muted-foreground">
                      {Math.max(60, 95 - i * 4)}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(60, 95 - i * 4)}%`,
                        background: "oklch(0.53 0.19 264)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No skills detected yet.
            </p>
          )}
        </motion.div>

        {/* Formatting Tips */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-card border border-border rounded-xl p-5 shadow-card"
          data-ocid="dashboard.formatting.panel"
        >
          <h3 className="font-display font-bold text-base mb-4">
            Formatting & Quality
          </h3>
          {latestAnalysis && latestAnalysis.formattingTips.length > 0 ? (
            <div className="space-y-3">
              {latestAnalysis.formattingTips.slice(0, 5).map((tip) => (
                <div key={tip.slice(0, 40)} className="flex gap-2.5 text-sm">
                  <AlertCircle
                    className="w-4 h-4 mt-0.5 flex-shrink-0"
                    style={{ color: "#F59E0B" }}
                  />
                  <span style={{ color: "oklch(0.51 0.044 248)" }}>{tip}</span>
                </div>
              ))}
              {latestAnalysis.formattingTips.length === 0 && (
                <div className="flex gap-2 text-sm">
                  <CheckCircle
                    className="w-4 h-4 mt-0.5"
                    style={{ color: "#22C55E" }}
                  />
                  <span>Excellent formatting! No major issues found.</span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex gap-2 text-sm">
              <CheckCircle
                className="w-4 h-4 mt-0.5"
                style={{ color: "#22C55E" }}
              />
              <span>Great formatting! No major issues detected.</span>
            </div>
          )}
        </motion.div>
      </div>

      {/* Job Compatibility */}
      {compatibilities && compatibilities.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          data-ocid="dashboard.jobs.section"
        >
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-lg font-display font-bold"
              style={{ color: "oklch(0.15 0.03 254)" }}
            >
              Recent Job Matches
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate("jobmatch")}
              data-ocid="dashboard.jobs.link"
            >
              <TrendingUp className="w-4 h-4 mr-1" /> Run New Match
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {compatibilities.slice(0, 4).map((result, i) => {
              const matchPct = Number(result.matchPercent);
              const matchColor =
                matchPct >= 70
                  ? "#22C55E"
                  : matchPct >= 40
                    ? "#F59E0B"
                    : "#EF4444";
              return (
                <div
                  key={String(result.id)}
                  className="bg-card border border-border rounded-xl p-5 shadow-card"
                  data-ocid={`dashboard.jobs.item.${i + 1}`}
                >
                  <div className="flex items-center gap-4">
                    <CircularProgress
                      value={matchPct}
                      size={64}
                      strokeWidth={6}
                      color={matchColor}
                      label={`${matchPct}%`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">
                        Job Match #{i + 1}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {result.matchedSkills.length} matched ·{" "}
                        {result.missingSkills.length} missing
                      </div>
                    </div>
                  </div>
                  {result.missingSkills.length > 0 && (
                    <div className="mt-3">
                      <div className="text-xs font-medium text-muted-foreground mb-1">
                        Key Gaps:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {result.missingSkills.slice(0, 3).map((skill) => (
                          <Badge
                            key={skill}
                            variant="outline"
                            className="text-xs"
                            style={{ color: "#EF4444", borderColor: "#FCA5A5" }}
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {(!compatibilities || compatibilities.length === 0) && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-border rounded-xl p-5 shadow-card flex items-center justify-between"
        >
          <div>
            <h3 className="font-display font-semibold">Try Job Matching</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Paste a job description to see how well your resume matches.
            </p>
          </div>
          <Button
            onClick={() => onNavigate("jobmatch")}
            className="gap-2 rounded-xl"
            data-ocid="dashboard.jobmatch.primary_button"
          >
            <TrendingUp className="w-4 h-4" /> Match Now
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
