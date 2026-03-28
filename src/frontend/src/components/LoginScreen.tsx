import { Button } from "@/components/ui/button";
import { BarChart3, FileText, Target, Zap } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LoginScreen() {
  const { login, isLoggingIn } = useInternetIdentity();

  const features = [
    {
      icon: FileText,
      title: "Smart Resume Analysis",
      desc: "Get detailed scoring on skills, formatting, and ATS compatibility",
    },
    {
      icon: Target,
      title: "Job Match Scoring",
      desc: "Compare your resume against job descriptions with precise skill matching",
    },
    {
      icon: Zap,
      title: "Instant Feedback",
      desc: "Real-time suggestions to improve your resume quality and visibility",
    },
    {
      icon: BarChart3,
      title: "Track Progress",
      desc: "View your analysis history and monitor improvement over time",
    },
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "oklch(0.97 0.008 245)" }}
    >
      {/* Top Nav */}
      <header
        className="h-14 flex items-center px-6 gap-3"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.17 0.048 250), oklch(0.22 0.055 249))",
        }}
      >
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-white text-lg tracking-tight">
            ResumePro AI
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-5xl w-full mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Hero */}
            <div className="space-y-6">
              <div>
                <h1
                  className="font-display font-extrabold text-4xl leading-tight"
                  style={{ color: "oklch(0.15 0.03 254)" }}
                >
                  Land Your Dream Job with a
                  <span
                    className="block"
                    style={{ color: "oklch(0.53 0.19 264)" }}
                  >
                    {" "}
                    Winning Resume
                  </span>
                </h1>
                <p
                  className="mt-4 text-lg"
                  style={{ color: "oklch(0.51 0.044 248)" }}
                >
                  AI-powered resume analysis, ATS optimization, and job
                  compatibility scoring — all in one place.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {features.map((f) => (
                  <div
                    key={f.title}
                    className="flex gap-3 p-3 rounded-lg bg-white shadow-card"
                  >
                    <div
                      className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
                      style={{ background: "oklch(0.95 0.018 257)" }}
                    >
                      <f.icon
                        className="w-4 h-4"
                        style={{ color: "oklch(0.53 0.19 264)" }}
                      />
                    </div>
                    <div>
                      <div
                        className="text-sm font-semibold"
                        style={{ color: "oklch(0.15 0.03 254)" }}
                      >
                        {f.title}
                      </div>
                      <div
                        className="text-xs mt-0.5"
                        style={{ color: "oklch(0.51 0.044 248)" }}
                      >
                        {f.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Login card */}
            <div className="bg-white rounded-2xl shadow-card-hover p-8 border border-border">
              <div className="text-center space-y-2 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto">
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <h2
                  className="text-2xl font-display font-bold"
                  style={{ color: "oklch(0.15 0.03 254)" }}
                >
                  Welcome to ResumePro AI
                </h2>
                <p
                  className="text-sm"
                  style={{ color: "oklch(0.51 0.044 248)" }}
                >
                  Sign in securely to analyze your resume
                </p>
              </div>

              <div className="space-y-4">
                <Button
                  data-ocid="login.primary_button"
                  className="w-full h-11 text-base font-semibold rounded-xl"
                  onClick={login}
                  disabled={isLoggingIn}
                >
                  {isLoggingIn
                    ? "Signing in..."
                    : "Sign In with Internet Identity"}
                </Button>
                <p
                  className="text-center text-xs"
                  style={{ color: "oklch(0.51 0.044 248)" }}
                >
                  Secure, decentralized authentication — no passwords required.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer
        className="py-4 text-center text-xs"
        style={{ color: "oklch(0.51 0.044 248)" }}
      >
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-primary"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
