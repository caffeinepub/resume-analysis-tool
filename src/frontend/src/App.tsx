import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Toaster } from "@/components/ui/sonner";
import {
  ChevronDown,
  FileText,
  History as HistoryIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Target,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { LoginScreen } from "./components/LoginScreen";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { Dashboard } from "./pages/Dashboard";
import { History } from "./pages/History";
import { JobMatch } from "./pages/JobMatch";
import { UploadResume } from "./pages/UploadResume";

type Page = "dashboard" | "upload" | "jobmatch" | "history";

const NAV_ITEMS = [
  { id: "dashboard" as Page, label: "Dashboard", icon: LayoutDashboard },
  { id: "upload" as Page, label: "Upload Resume", icon: Upload },
  { id: "jobmatch" as Page, label: "Job Match", icon: Target },
  { id: "history" as Page, label: "History", icon: HistoryIcon },
];

export default function App() {
  const { identity, clear, isInitializing } = useInternetIdentity();
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = (page: string) => setCurrentPage(page as Page);

  if (isInitializing) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "oklch(0.97 0.008 245)" }}
      >
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!identity) {
    return <LoginScreen />;
  }

  const principal = identity.getPrincipal().toString();
  const shortPrincipal = `${principal.slice(0, 5)}...${principal.slice(-3)}`;

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard onNavigate={navigate} />;
      case "upload":
        return <UploadResume onNavigate={navigate} />;
      case "jobmatch":
        return <JobMatch />;
      case "history":
        return <History />;
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "oklch(0.97 0.008 245)" }}
    >
      <Toaster position="top-right" />

      {/* Top Nav */}
      <header
        className="h-14 flex items-center px-4 md:px-6 gap-4 flex-shrink-0 z-30 sticky top-0"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.17 0.048 250), oklch(0.22 0.055 249))",
        }}
      >
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            className="md:hidden p-1 rounded text-white/80 hover:text-white"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-white text-lg tracking-tight">
            ResumePro AI
          </span>
        </div>

        {/* Centered nav links (desktop) */}
        <nav
          className="hidden md:flex items-center gap-1 flex-1 justify-center"
          data-ocid="nav.section"
        >
          {NAV_ITEMS.map((item) => (
            <button
              type="button"
              key={item.id}
              data-ocid={`nav.${item.id}.link`}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                currentPage === item.id
                  ? "bg-white/20 text-white"
                  : "text-white/70 hover:text-white hover:bg-white/10"
              }`}
              onClick={() => setCurrentPage(item.id)}
            >
              <item.icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right: user controls */}
        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors"
                data-ocid="nav.user.button"
              >
                <Avatar className="w-7 h-7">
                  <AvatarFallback
                    className="text-xs font-bold"
                    style={{
                      background: "oklch(0.53 0.19 264)",
                      color: "white",
                    }}
                  >
                    {shortPrincipal.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:block text-sm text-white/90 max-w-[120px] truncate">
                  {shortPrincipal}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-white/60" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem
                className="text-destructive focus:text-destructive cursor-pointer"
                onClick={clear}
                data-ocid="nav.logout.button"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Hero Banner */}
      <div
        className="px-4 md:px-6 py-4 flex items-center justify-between"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.17 0.048 250), oklch(0.22 0.055 249))",
        }}
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-extrabold text-white leading-tight">
            {currentPage === "dashboard" && "Welcome back!"}
            {currentPage === "upload" && "Upload Your Resume"}
            {currentPage === "jobmatch" && "Job Match Analysis"}
            {currentPage === "history" && "Your Resume History"}
          </h1>
          <p
            className="text-sm mt-0.5"
            style={{ color: "oklch(0.83 0.022 246)" }}
          >
            {currentPage === "dashboard" &&
              "Here's an overview of your resume performance."}
            {currentPage === "upload" &&
              "Get instant AI-powered feedback and scoring."}
            {currentPage === "jobmatch" &&
              "Compare your resume against job descriptions."}
            {currentPage === "history" &&
              "View and manage all your uploaded resumes."}
          </p>
        </div>
        {currentPage === "dashboard" && (
          <Button
            className="gap-2 rounded-xl flex-shrink-0"
            onClick={() => setCurrentPage("upload")}
            data-ocid="hero.upload.primary_button"
          >
            <Upload className="w-4 h-4" />
            Upload Resume
          </Button>
        )}
      </div>

      {/* Main layout */}
      <div className="flex flex-1 min-h-0">
        {/* Sidebar (desktop) */}
        <aside className="hidden md:flex flex-col w-56 flex-shrink-0 bg-card border-r border-border shadow-xs">
          <nav className="flex-1 py-4 px-3 space-y-0.5" data-ocid="sidebar.nav">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  data-ocid={`sidebar.${item.id}.link`}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-secondary text-accent-foreground"
                      : "text-foreground/70 hover:text-foreground hover:bg-muted"
                  }`}
                  onClick={() => setCurrentPage(item.id)}
                >
                  <item.icon
                    className="w-4 h-4 flex-shrink-0"
                    style={isActive ? { color: "oklch(0.53 0.19 264)" } : {}}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Summary card */}
          <div className="mx-3 mb-4 p-3 rounded-xl border border-border bg-background">
            <div className="text-xs font-semibold text-muted-foreground mb-1">
              Signed in as
            </div>
            <div
              className="text-xs font-medium truncate"
              style={{ color: "oklch(0.53 0.19 264)" }}
            >
              {shortPrincipal}
            </div>
            <button
              type="button"
              className="mt-2 text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 w-full"
              onClick={clear}
              data-ocid="sidebar.logout.button"
            >
              <LogOut className="w-3 h-3" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/40 z-40 md:hidden"
                onClick={() => setSidebarOpen(false)}
              />
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="fixed left-0 top-0 h-full w-64 bg-card border-r border-border z-50 flex flex-col md:hidden"
                data-ocid="sidebar.sheet"
              >
                <div
                  className="flex items-center justify-between p-4 border-b border-border"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.17 0.048 250), oklch(0.22 0.055 249))",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                      <FileText className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="font-display font-bold text-white">
                      ResumePro AI
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="text-white/80 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="flex-1 py-4 px-3 space-y-0.5">
                  {NAV_ITEMS.map((item) => {
                    const isActive = currentPage === item.id;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                          isActive
                            ? "bg-secondary text-accent-foreground"
                            : "text-foreground/70 hover:text-foreground hover:bg-muted"
                        }`}
                        onClick={() => {
                          setCurrentPage(item.id);
                          setSidebarOpen(false);
                        }}
                        data-ocid={`sidebar.mobile.${item.id}.link`}
                      >
                        <item.icon
                          className="w-4 h-4 flex-shrink-0"
                          style={
                            isActive ? { color: "oklch(0.53 0.19 264)" } : {}
                          }
                        />
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Content */}
        <main className="flex-1 min-w-0 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Footer */}
      <footer className="py-3 px-6 border-t border-border text-center text-xs text-muted-foreground bg-card">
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
