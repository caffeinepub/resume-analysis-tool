import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle,
  ChevronDown,
  Loader2,
  Target,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { CircularProgress } from "../components/CircularProgress";
import {
  useMyResumes,
  useSaveCompatibilityMutation,
  useSaveJobDescriptionMutation,
} from "../hooks/useQueries";
import { analyzeCompatibility } from "../utils/resumeAnalyzer";
import type { CompatibilityAnalysis } from "../utils/resumeAnalyzer";

export function JobMatch() {
  const { data: resumes, isLoading } = useMyResumes();
  const [selectedResumeId, setSelectedResumeId] = useState<bigint | null>(null);
  const [jobTitle, setJobTitle] = useState("");
  const [jobCompany, setJobCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<CompatibilityAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const saveJobDesc = useSaveJobDescriptionMutation();
  const saveCompatibility = useSaveCompatibilityMutation();

  const selectedResume = resumes?.find((r) => r.id === selectedResumeId);

  const handleAnalyze = async () => {
    if (!selectedResume || !jobDescription.trim()) {
      toast.error("Please select a resume and enter a job description.");
      return;
    }
    setIsAnalyzing(true);
    try {
      const analysis = analyzeCompatibility(
        selectedResume.resumeText,
        jobDescription,
      );
      setResult(analysis);

      // Save to backend
      const jobDescId = await saveJobDesc.mutateAsync({
        title: jobTitle || "Untitled Position",
        company: jobCompany || "Unknown Company",
        description: jobDescription,
      });

      await saveCompatibility.mutateAsync({
        resumeId: selectedResume.id,
        jobDescId,
        matchPercent: analysis.matchPercent,
        matchedSkills: analysis.matchedSkills,
        missingSkills: analysis.missingSkills,
        recommendation: analysis.recommendation,
      });

      toast.success("Job match analysis saved!");
    } catch (err) {
      console.error(err);
      toast.error("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const matchColor = result
    ? result.matchPercent >= 70
      ? "#22C55E"
      : result.matchPercent >= 40
        ? "#F59E0B"
        : "#EF4444"
    : "#2F6FED";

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
          Job Match Analysis
        </h2>
        <p className="text-muted-foreground mt-1">
          Compare your resume against a job description to see your
          compatibility score.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Resume Selection */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-5 shadow-card space-y-4">
            <h3 className="font-display font-bold">Select Resume</h3>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-12 rounded-lg" />
                ))}
              </div>
            ) : !resumes || resumes.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No resumes uploaded yet.
              </p>
            ) : (
              <div className="space-y-2" data-ocid="jobmatch.resume.select">
                {resumes.map((resume) => (
                  <button
                    type="button"
                    key={String(resume.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                      selectedResumeId === resume.id
                        ? "border-primary bg-secondary"
                        : "border-border bg-background hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedResumeId(resume.id)}
                  >
                    <div
                      className="w-8 h-8 rounded flex items-center justify-center flex-shrink-0"
                      style={{ background: "oklch(0.95 0.018 257)" }}
                    >
                      <Target
                        className="w-4 h-4"
                        style={{ color: "oklch(0.53 0.19 264)" }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">
                        {resume.filename}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {resume.resumeText.length} characters
                      </div>
                    </div>
                    {selectedResumeId === resume.id && (
                      <CheckCircle
                        className="w-4 h-4 flex-shrink-0"
                        style={{ color: "#22C55E" }}
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Job Details */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-card space-y-4">
            <h3 className="font-display font-bold">Job Details</h3>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="jobTitle">Job Title</Label>
                <Input
                  id="jobTitle"
                  placeholder="e.g. Senior Software Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  data-ocid="jobmatch.title.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jobCompany">Company</Label>
                <Input
                  id="jobCompany"
                  placeholder="e.g. Acme Corporation"
                  value={jobCompany}
                  onChange={(e) => setJobCompany(e.target.value)}
                  data-ocid="jobmatch.company.input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Job Description */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-5 shadow-card space-y-4">
            <h3 className="font-display font-bold">Job Description</h3>
            <Textarea
              placeholder="Paste the full job description here..."
              className="min-h-[200px] resize-y"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              data-ocid="jobmatch.description.textarea"
            />
            <Button
              className="w-full h-11 font-semibold rounded-xl gap-2"
              onClick={handleAnalyze}
              disabled={
                isAnalyzing || !selectedResume || !jobDescription.trim()
              }
              data-ocid="jobmatch.analyze.primary_button"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Analyzing...
                </>
              ) : (
                <>
                  <Target className="w-4 h-4" /> Analyze Match
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
            data-ocid="jobmatch.result.section"
          >
            <h3
              className="text-lg font-display font-bold"
              style={{ color: "oklch(0.15 0.03 254)" }}
            >
              Analysis Results
            </h3>

            <div className="grid sm:grid-cols-3 gap-4">
              {/* Match Score */}
              <div className="bg-card border border-border rounded-xl p-5 shadow-card flex flex-col items-center gap-3">
                <CircularProgress
                  value={result.matchPercent}
                  size={96}
                  strokeWidth={8}
                  color={matchColor}
                  label={`${result.matchPercent}%`}
                  sublabel="match"
                />
                <div className="text-center">
                  <div className="font-semibold text-sm">Overall Match</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {result.matchPercent >= 70
                      ? "Strong fit"
                      : result.matchPercent >= 40
                        ? "Moderate fit"
                        : "Weak fit"}
                  </div>
                </div>
              </div>

              {/* Matched Skills */}
              <div className="bg-card border border-border rounded-xl p-5 shadow-card">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle
                    className="w-4 h-4"
                    style={{ color: "#22C55E" }}
                  />
                  <span className="font-semibold text-sm">
                    Matched Skills ({result.matchedSkills.length})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.matchedSkills.slice(0, 10).map((skill) => (
                    <Badge
                      key={skill}
                      className="text-xs"
                      style={{
                        background: "oklch(0.95 0.05 152)",
                        color: "#22C55E",
                        border: "none",
                      }}
                    >
                      {skill}
                    </Badge>
                  ))}
                  {result.matchedSkills.length > 10 && (
                    <Badge variant="outline" className="text-xs">
                      <ChevronDown className="w-3 h-3 mr-0.5" />+
                      {result.matchedSkills.length - 10} more
                    </Badge>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="bg-card border border-border rounded-xl p-5 shadow-card">
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="w-4 h-4" style={{ color: "#EF4444" }} />
                  <span className="font-semibold text-sm">
                    Missing Skills ({result.missingSkills.length})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingSkills.slice(0, 10).map((skill) => (
                    <Badge
                      key={skill}
                      variant="outline"
                      className="text-xs"
                      style={{ color: "#EF4444", borderColor: "#FCA5A5" }}
                    >
                      {skill}
                    </Badge>
                  ))}
                  {result.missingSkills.length > 10 && (
                    <Badge variant="outline" className="text-xs">
                      <ChevronDown className="w-3 h-3 mr-0.5" />+
                      {result.missingSkills.length - 10} more
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Recommendation */}
            <div
              className="bg-card border rounded-xl p-5 shadow-card"
              style={{ borderColor: `${matchColor}66` }}
            >
              <h4 className="font-semibold mb-2">Recommendation</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {result.recommendation}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
