export interface ResumeAnalysis {
  overallScore: number;
  skills: string[];
  formattingTips: string[];
  atsRating: "High" | "Medium" | "Low";
  skillsMatchPercent: number;
}

export interface CompatibilityAnalysis {
  matchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  recommendation: string;
}

const TECH_SKILLS = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C++",
  "C#",
  "Go",
  "Rust",
  "Ruby",
  "PHP",
  "Swift",
  "Kotlin",
  "Scala",
  "R",
  "MATLAB",
  "React",
  "Angular",
  "Vue",
  "Next.js",
  "Nuxt",
  "Svelte",
  "Node.js",
  "Express",
  "Django",
  "Flask",
  "Spring",
  "FastAPI",
  "Rails",
  "SQL",
  "MySQL",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Elasticsearch",
  "DynamoDB",
  "SQLite",
  "AWS",
  "Azure",
  "GCP",
  "Docker",
  "Kubernetes",
  "Terraform",
  "Ansible",
  "Git",
  "GitHub",
  "GitLab",
  "CI/CD",
  "Jenkins",
  "GitHub Actions",
  "REST",
  "GraphQL",
  "gRPC",
  "WebSocket",
  "OAuth",
  "JWT",
  "Machine Learning",
  "Deep Learning",
  "TensorFlow",
  "PyTorch",
  "scikit-learn",
  "NLP",
  "Computer Vision",
  "Data Science",
  "Data Analysis",
  "Pandas",
  "NumPy",
  "Tableau",
  "Power BI",
  "Excel",
  "Looker",
  "HTML",
  "CSS",
  "SASS",
  "Tailwind",
  "Bootstrap",
  "Linux",
  "Unix",
  "Bash",
  "Shell Scripting",
  "Microservices",
  "Serverless",
  "Lambda",
  "Cloud Functions",
  "Agile",
  "Scrum",
  "Kanban",
  "JIRA",
  "Confluence",
  "DevOps",
  "SRE",
  "Infrastructure",
  "Networking",
  "Security",
  "Blockchain",
  "Solidity",
  "Web3",
];

const SOFT_SKILLS = [
  "Leadership",
  "Management",
  "Communication",
  "Teamwork",
  "Collaboration",
  "Problem Solving",
  "Critical Thinking",
  "Creativity",
  "Innovation",
  "Project Management",
  "Stakeholder Management",
  "Mentoring",
  "Coaching",
  "Analytical",
  "Strategic",
  "Planning",
  "Execution",
  "Delivery",
  "Customer Focus",
  "Cross-functional",
  "Budget Management",
  "Risk Management",
];

const ALL_SKILLS = [...TECH_SKILLS, ...SOFT_SKILLS];

function normalizeText(text: string): string {
  return text.toLowerCase();
}

function extractSkills(text: string): string[] {
  const normalized = normalizeText(text);
  return ALL_SKILLS.filter((skill) => normalized.includes(skill.toLowerCase()));
}

function hasSection(text: string, keywords: string[]): boolean {
  const normalized = normalizeText(text);
  return keywords.some((kw) => normalized.includes(kw.toLowerCase()));
}

export function analyzeResume(resumeText: string): ResumeAnalysis {
  const skills = extractSkills(resumeText);
  const wordCount = resumeText.trim().split(/\s+/).length;
  const charCount = resumeText.length;

  let score = 0;
  const formattingTips: string[] = [];

  // Length scoring (0-20 pts)
  if (wordCount > 400) score += 20;
  else if (wordCount > 200) score += 12;
  else if (wordCount > 100) score += 6;
  else {
    formattingTips.push(
      "Resume is too short. Aim for at least 400 words to properly showcase your experience.",
    );
  }

  // Sections scoring (0-30 pts)
  const hasExperience = hasSection(resumeText, [
    "experience",
    "work history",
    "employment",
    "positions",
  ]);
  const hasEducation = hasSection(resumeText, [
    "education",
    "university",
    "college",
    "degree",
    "bachelor",
    "master",
    "phd",
  ]);
  const hasSkillsSection = hasSection(resumeText, [
    "skills",
    "technologies",
    "competencies",
    "expertise",
  ]);
  const hasContactInfo = hasSection(resumeText, [
    "email",
    "phone",
    "linkedin",
    "github",
    "@",
  ]);
  const hasSummary = hasSection(resumeText, [
    "summary",
    "objective",
    "profile",
    "about",
  ]);

  if (hasExperience) score += 10;
  else
    formattingTips.push(
      "Add a clear Work Experience section to highlight your career history.",
    );

  if (hasEducation) score += 8;
  else
    formattingTips.push(
      "Include an Education section with your degrees and certifications.",
    );

  if (hasSkillsSection) score += 7;
  else
    formattingTips.push(
      "Add a dedicated Skills section to improve ATS detection of your technical abilities.",
    );

  if (hasContactInfo) score += 5;
  else
    formattingTips.push(
      "Ensure your contact information (email, phone, LinkedIn) is clearly visible.",
    );

  if (hasSummary) score += 4; // bonus
  // No penalty for missing summary, but suggest it
  if (!hasSummary) {
    formattingTips.push(
      "Consider adding a professional summary at the top to immediately capture attention.",
    );
  }

  // Skills scoring (0-25 pts)
  const skillScore = Math.min(25, skills.length * 2);
  score += skillScore;

  if (skills.length < 5) {
    formattingTips.push(
      "Include more technical skills and keywords relevant to your target roles.",
    );
  }

  // Keyword density (0-15 pts)
  const hasQuantifiedAchievements =
    /\d+%|\$\d+|\d+x|increased|decreased|improved|reduced|grew|achieved/i.test(
      resumeText,
    );
  if (hasQuantifiedAchievements) score += 15;
  else
    formattingTips.push(
      "Quantify your achievements with numbers (e.g., 'increased revenue by 30%', 'managed team of 10').",
    );

  // Dates check (0-10 pts)
  const hasDates = /20\d{2}|19\d{2}|present|current/i.test(resumeText);
  if (hasDates) score += 10;
  else
    formattingTips.push(
      "Add dates to your work experience and education entries.",
    );

  // Cap at 100
  score = Math.min(100, score);

  // Ensure minimum reasonable score
  if (charCount > 0 && score < 10) score = 10;

  const atsRating: "High" | "Medium" | "Low" =
    score > 75 ? "High" : score > 50 ? "Medium" : "Low";

  const skillsMatchPercent = Math.round(
    (skills.length / Math.max(1, ALL_SKILLS.length)) * 100 * 5,
  );
  const clampedSkillsPercent = Math.min(100, Math.max(0, skillsMatchPercent));

  return {
    overallScore: score,
    skills,
    formattingTips,
    atsRating,
    skillsMatchPercent: clampedSkillsPercent,
  };
}

export function analyzeCompatibility(
  resumeText: string,
  jobDescription: string,
): CompatibilityAnalysis {
  // Extract skills from the job description
  const jobSkills = extractSkills(jobDescription);

  // Also extract additional keywords from job description
  const jobWords = jobDescription
    .toLowerCase()
    .split(/[\s,;.()\[\]{}\-]+/)
    .filter((w) => w.length > 3);

  const uniqueJobKeywords = Array.from(
    new Set([
      ...jobSkills,
      ...jobWords.filter((w) => ALL_SKILLS.some((s) => s.toLowerCase() === w)),
    ]),
  );

  const totalJobSkills = uniqueJobKeywords.length || 1;
  const resumeNormalized = normalizeText(resumeText);

  const matchedSkills = uniqueJobKeywords.filter((skill) =>
    resumeNormalized.includes(skill.toLowerCase()),
  );

  const missingSkills = uniqueJobKeywords.filter(
    (skill) => !resumeNormalized.includes(skill.toLowerCase()),
  );

  const matchPercent = Math.round(
    (matchedSkills.length / totalJobSkills) * 100,
  );

  let recommendation = "";
  if (matchPercent >= 80) {
    recommendation =
      "Excellent match! Your resume strongly aligns with this position. You have most of the required skills. Consider applying immediately and highlighting your matched skills in your cover letter.";
  } else if (matchPercent >= 60) {
    recommendation = `Good match. You have ${matchedSkills.length} of the required skills. Focus on addressing the ${missingSkills.length} missing skill areas in your cover letter or by acquiring them through courses/projects.`;
  } else if (matchPercent >= 40) {
    recommendation = `Moderate match. You meet about half the requirements. Consider gaining experience in: ${missingSkills.slice(0, 3).join(", ")}. Tailor your resume to emphasize transferable skills.`;
  } else if (matchPercent >= 20) {
    recommendation = `Low match. Significant skill gaps exist. To improve your candidacy, focus on acquiring: ${missingSkills.slice(0, 5).join(", ")}. Consider roles that better match your current skill set.`;
  } else {
    recommendation =
      "Very low match. This role requires significantly different skills from your current profile. We recommend exploring related positions that better align with your background, or investing in upskilling for the key requirements.";
  }

  return {
    matchPercent,
    matchedSkills,
    missingSkills,
    recommendation,
  };
}

// Extract text from a File object (PDF or txt)
export async function extractTextFromFile(file: File): Promise<string> {
  if (file.type === "text/plain" || file.name.endsWith(".txt")) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
    // Basic PDF text extraction: look for text content in PDF stream
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const raw = e.target?.result as string;
          // Extract text between BT and ET markers (PDF text blocks)
          const textBlocks: string[] = [];
          const btEtRegex = /BT[\s\S]*?ET/g;
          let match: RegExpExecArray | null;
          // biome-ignore lint/suspicious/noAssignInExpressions: standard regex loop pattern
          while ((match = btEtRegex.exec(raw)) !== null) {
            const block = match[0];
            // Extract text in parentheses: (text)
            const parenRegex = /\(([^)]+)\)/g;
            let parenMatch: RegExpExecArray | null;
            // biome-ignore lint/suspicious/noAssignInExpressions: standard regex loop pattern
            while ((parenMatch = parenRegex.exec(block)) !== null) {
              const txt = parenMatch[1].replace(/\\[()\\]/g, "");
              if (txt.trim().length > 0) textBlocks.push(txt);
            }
          }
          // Fallback: extract printable ASCII strings longer than 3 chars
          if (textBlocks.length === 0) {
            const printableRegex = /[\x20-\x7E]{4,}/g;
            let printMatch: RegExpExecArray | null;
            // biome-ignore lint/suspicious/noAssignInExpressions: standard regex loop pattern
            while ((printMatch = printableRegex.exec(raw)) !== null) {
              textBlocks.push(printMatch[0]);
            }
          }
          resolve(textBlocks.join(" "));
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = reject;
      reader.readAsBinaryString(file);
    });
  }

  throw new Error("Unsupported file type. Please upload a PDF or .txt file.");
}
