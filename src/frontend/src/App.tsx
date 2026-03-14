import GenerateTab from "@/components/GenerateTab";
import SavedTab from "@/components/SavedTab";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bookmark, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export default function App() {
  const [activeTab, setActiveTab] = useState("generate");

  return (
    <div className="min-h-screen bg-background">
      {/* Subtle gold gradient at the very top */}
      <div
        aria-hidden
        className="fixed inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, oklch(0.62 0.22 280 / 0.6), transparent)",
        }}
      />
      {/* Faint radial glow at top center */}
      <div
        aria-hidden
        className="fixed top-0 left-1/2 -translate-x-1/2 w-96 h-48 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, oklch(0.62 0.22 280 / 0.08), transparent 70%)",
        }}
      />

      <div className="max-w-md mx-auto px-4 pt-10 pb-6">
        {/* Header */}
        <header data-ocid="header.section" className="text-center mb-10">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Logo mark */}
            <div className="flex justify-center mb-4">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center gold-glow"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.62 0.22 280), oklch(0.50 0.20 275))",
                }}
              >
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight gold-gradient-text mb-2">
              PromptStudio
            </h1>
            <p className="text-muted-foreground font-body text-sm leading-relaxed max-w-xs mx-auto">
              Generate Professional AI Prompts for Product Photography
            </p>
          </motion.div>
        </header>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="w-full h-12 bg-card border border-border/50 rounded-xl mb-8 p-1">
              <TabsTrigger
                data-ocid="generate.tab"
                value="generate"
                className="flex-1 h-full rounded-lg font-body text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-gold transition-all duration-200"
              >
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Generate
              </TabsTrigger>
              <TabsTrigger
                data-ocid="saved.tab"
                value="saved"
                className="flex-1 h-full rounded-lg font-body text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-gold transition-all duration-200"
              >
                <Bookmark className="mr-1.5 h-3.5 w-3.5" />
                Saved
              </TabsTrigger>
            </TabsList>

            <AnimatePresence mode="wait">
              <TabsContent value="generate" className="mt-0">
                <GenerateTab />
              </TabsContent>
              <TabsContent value="saved" className="mt-0">
                <SavedTab />
              </TabsContent>
            </AnimatePresence>
          </Tabs>
        </motion.div>

        {/* Footer */}
        <footer className="mt-12 pt-6 border-t border-border/30 text-center">
          <p className="text-muted-foreground text-xs font-body">
            © {new Date().getFullYear()}. Built with{" "}
            <span className="text-gold">♥</span> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:text-gold-light transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>

      <Toaster
        theme="dark"
        toastOptions={{
          style: {
            background: "oklch(0.13 0.018 270)",
            border: "1px solid oklch(0.62 0.22 280 / 0.3)",
            color: "oklch(0.96 0.008 270)",
          },
        }}
      />
    </div>
  );
}
