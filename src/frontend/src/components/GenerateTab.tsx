import AIRecognitionMode from "@/components/AIRecognitionMode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSavePrompt } from "@/hooks/useQueries";
import {
  BACKGROUND_OPTIONS,
  LIGHTING_OPTIONS,
  PHOTOGRAPHY_STYLE_GROUPS,
  PRESENTATION_OPTIONS,
  PRODUCT_TYPES,
  generatePrompt,
} from "@/lib/promptData";
import {
  Check,
  Copy,
  Loader2,
  PenLine,
  RefreshCw,
  Save,
  ScanSearch,
  Share2,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

type Mode = "manual" | "ai";

export default function GenerateTab() {
  const [mode, setMode] = useState<Mode>("manual");

  const [productName, setProductName] = useState("");
  const [productType, setProductType] = useState("");
  const [style, setStyle] = useState("");
  const [presentation, setPresentation] = useState("");
  const [lighting, setLighting] = useState("");
  const [background, setBackground] = useState("");
  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const { mutateAsync: savePrompt, isPending: isSaving } = useSavePrompt();

  const canGenerate =
    productType && style && presentation && lighting && background;

  function handleGenerate() {
    if (!canGenerate) {
      toast.error("Please fill in all fields before generating.");
      return;
    }
    const prompt = generatePrompt({
      productName,
      productType,
      style,
      presentation,
      lighting,
      background,
    });
    setGeneratedPrompt(prompt);
    setSaved(false);
  }

  async function handleCopy() {
    if (!generatedPrompt) return;
    await navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    toast.success("Prompt copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleSave() {
    if (!generatedPrompt || saved) return;
    try {
      await savePrompt({
        text: generatedPrompt,
        productName: productName || productType,
      });
      setSaved(true);
      toast.success("Prompt saved!");
    } catch {
      toast.error("Failed to save prompt.");
    }
  }

  function handleShare() {
    if (!generatedPrompt) return;
    if (navigator.share) {
      navigator
        .share({ title: "PromptStudio", text: generatedPrompt })
        .catch(() => {});
    } else {
      handleCopy();
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Mode Toggle */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0 }}
        className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-card border border-border/50"
      >
        <button
          data-ocid="manual_mode.tab"
          type="button"
          onClick={() => setMode("manual")}
          className={`flex items-center justify-center gap-2 h-10 rounded-lg font-body text-sm font-medium transition-all duration-200 ${
            mode === "manual"
              ? "gold-gradient-bg text-primary-foreground gold-glow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <PenLine className="h-3.5 w-3.5" />
          Manual
        </button>
        <button
          data-ocid="ai_mode.tab"
          type="button"
          onClick={() => setMode("ai")}
          className={`flex items-center justify-center gap-2 h-10 rounded-lg font-body text-sm font-medium transition-all duration-200 ${
            mode === "ai"
              ? "gold-gradient-bg text-primary-foreground gold-glow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ScanSearch className="h-3.5 w-3.5" />
          AI Recognition
        </button>
      </motion.div>

      <AnimatePresence mode="wait">
        {mode === "ai" ? (
          <motion.div
            key="ai"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            <AIRecognitionMode />
          </motion.div>
        ) : (
          <motion.div
            key="manual"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {/* Product Name */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="space-y-2"
            >
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Product Name
              </Label>
              <Input
                data-ocid="product_name.input"
                placeholder="e.g. Gold Jhumka, Red Lip Gloss"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:border-gold focus:ring-gold/30 h-12 font-body"
              />
            </motion.div>

            {/* Product Type */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-2"
            >
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Product Type
              </Label>
              <Select value={productType} onValueChange={setProductType}>
                <SelectTrigger
                  data-ocid="product_type.select"
                  className="bg-input border-border text-foreground h-12 font-body focus:ring-gold/30 focus:border-gold"
                >
                  <SelectValue placeholder="Select product type" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {PRODUCT_TYPES.map((opt) => (
                    <SelectItem
                      key={opt}
                      value={opt}
                      className="font-body focus:bg-gold/10 focus:text-gold"
                    >
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </motion.div>

            {/* Photography Style */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="space-y-2"
            >
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Photography Style
              </Label>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger
                  data-ocid="photography_style.select"
                  className="bg-input border-border text-foreground h-12 font-body focus:ring-gold/30 focus:border-gold"
                >
                  <SelectValue placeholder="Select photography style" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border max-h-72">
                  {PHOTOGRAPHY_STYLE_GROUPS.map((group) => (
                    <SelectGroup key={group.label}>
                      <SelectLabel className="text-gold text-xs uppercase tracking-wider font-body">
                        {group.label}
                      </SelectLabel>
                      {group.options.map((opt) => (
                        <SelectItem
                          key={opt}
                          value={opt}
                          className="font-body focus:bg-gold/10 focus:text-gold"
                        >
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            </motion.div>

            {/* Presentation */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-2"
            >
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Model / Presentation
              </Label>
              <Select value={presentation} onValueChange={setPresentation}>
                <SelectTrigger
                  data-ocid="presentation.select"
                  className="bg-input border-border text-foreground h-12 font-body focus:ring-gold/30 focus:border-gold"
                >
                  <SelectValue placeholder="Select presentation style" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {PRESENTATION_OPTIONS.map((opt) => (
                    <SelectItem
                      key={opt}
                      value={opt}
                      className="font-body focus:bg-gold/10 focus:text-gold"
                    >
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </motion.div>

            {/* Lighting */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="space-y-2"
            >
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Lighting Style
              </Label>
              <Select value={lighting} onValueChange={setLighting}>
                <SelectTrigger
                  data-ocid="lighting.select"
                  className="bg-input border-border text-foreground h-12 font-body focus:ring-gold/30 focus:border-gold"
                >
                  <SelectValue placeholder="Select lighting style" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {LIGHTING_OPTIONS.map((opt) => (
                    <SelectItem
                      key={opt}
                      value={opt}
                      className="font-body focus:bg-gold/10 focus:text-gold"
                    >
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </motion.div>

            {/* Background */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-2"
            >
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Background Style
              </Label>
              <Select value={background} onValueChange={setBackground}>
                <SelectTrigger
                  data-ocid="background.select"
                  className="bg-input border-border text-foreground h-12 font-body focus:ring-gold/30 focus:border-gold"
                >
                  <SelectValue placeholder="Select background style" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {BACKGROUND_OPTIONS.map((opt) => (
                    <SelectItem
                      key={opt}
                      value={opt}
                      className="font-body focus:bg-gold/10 focus:text-gold"
                    >
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </motion.div>

            {/* Generate Button */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              <Button
                data-ocid="generate.primary_button"
                onClick={handleGenerate}
                disabled={!canGenerate}
                className="w-full h-14 gold-gradient-bg text-primary-foreground font-body font-semibold text-base tracking-wide uppercase hover:opacity-90 transition-all duration-200 disabled:opacity-30 gold-glow"
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Generate Prompt
              </Button>
            </motion.div>

            {/* Output */}
            <AnimatePresence>
              {generatedPrompt && (
                <motion.div
                  data-ocid="prompt_output.section"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="relative rounded-xl border border-gold/30 bg-card p-5 space-y-4 gold-glow-sm"
                >
                  {/* Gold corner accent */}
                  <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-gold rounded-tl-xl" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-gold rounded-tr-xl" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-gold rounded-bl-xl" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-gold rounded-br-xl" />

                  <p className="text-xs uppercase tracking-widest text-gold font-body font-medium">
                    ✦ Generated Prompt
                  </p>
                  <div className="max-h-48 overflow-y-auto scrollbar-thin">
                    <p className="text-foreground/90 font-body text-sm leading-relaxed">
                      {generatedPrompt}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Button
                      data-ocid="copy.button"
                      variant="outline"
                      onClick={handleCopy}
                      className="border-gold/40 text-gold hover:bg-gold/10 hover:border-gold font-body text-sm transition-all"
                    >
                      {copied ? (
                        <Check className="mr-1.5 h-3.5 w-3.5" />
                      ) : (
                        <Copy className="mr-1.5 h-3.5 w-3.5" />
                      )}
                      {copied ? "Copied!" : "Copy"}
                    </Button>
                    <Button
                      data-ocid="save.button"
                      variant="outline"
                      onClick={handleSave}
                      disabled={isSaving || saved}
                      className="border-gold/40 text-gold hover:bg-gold/10 hover:border-gold font-body text-sm transition-all disabled:opacity-50"
                    >
                      {isSaving ? (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      ) : saved ? (
                        <Check className="mr-1.5 h-3.5 w-3.5" />
                      ) : (
                        <Save className="mr-1.5 h-3.5 w-3.5" />
                      )}
                      {isSaving ? "Saving..." : saved ? "Saved!" : "Save"}
                    </Button>
                    <Button
                      data-ocid="share.button"
                      variant="outline"
                      onClick={handleShare}
                      className="border-gold/40 text-gold hover:bg-gold/10 hover:border-gold font-body text-sm transition-all"
                    >
                      <Share2 className="mr-1.5 h-3.5 w-3.5" />
                      Share
                    </Button>
                    <Button
                      data-ocid="regenerate.button"
                      variant="outline"
                      onClick={handleGenerate}
                      className="border-gold/40 text-gold hover:bg-gold/10 hover:border-gold font-body text-sm transition-all"
                    >
                      <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                      Regenerate
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
