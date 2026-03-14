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
import { Textarea } from "@/components/ui/textarea";
import { useSavePrompt } from "@/hooks/useQueries";
import {
  type AnalysisResult,
  analyzeImage,
  generateAIPrompt,
} from "@/lib/imageAnalysis";
import {
  BACKGROUND_OPTIONS,
  LIGHTING_OPTIONS,
  PHOTOGRAPHY_STYLE_GROUPS,
  PRODUCT_TYPES,
} from "@/lib/promptData";
import {
  Camera,
  Check,
  Copy,
  ImagePlus,
  Loader2,
  RefreshCw,
  Save,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type Step =
  | "upload"
  | "preview"
  | "analyzing"
  | "success"
  | "fallback"
  | "result";

const ANALYZING_MESSAGES = [
  "Analyzing your product...",
  "Detecting product type...",
  "Identifying color & material...",
  "Generating prompt...",
];

export default function AIRecognitionMode() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null,
  );
  const [editablePrompt, setEditablePrompt] = useState("");
  const [analyzingMsgIdx, setAnalyzingMsgIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  // Fallback form state
  const [fbProductName, setFbProductName] = useState("");
  const [fbProductType, setFbProductType] = useState("");
  const [fbSelectedStyles, setFbSelectedStyles] = useState<string[]>([]);
  const [fbLighting, setFbLighting] = useState("");
  const [fbBackground, setFbBackground] = useState("");
  const [fbPrompt, setFbPrompt] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const { mutateAsync: savePrompt, isPending: isSaving } = useSavePrompt();

  // Cycle analyzing messages
  useEffect(() => {
    if (step !== "analyzing") return;
    const interval = setInterval(() => {
      setAnalyzingMsgIdx((prev) => (prev + 1) % ANALYZING_MESSAGES.length);
    }, 800);
    return () => clearInterval(interval);
  }, [step]);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileSelected(selected: File | null) {
    if (!selected) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setStep("preview");
    setSaved(false);
  }

  async function handleAnalyze() {
    if (!file) return;
    setStep("analyzing");
    setAnalyzingMsgIdx(0);
    try {
      const result = await analyzeImage(file);
      setAnalysisResult(result);
      if (result.confidence >= 0.5) {
        setEditablePrompt(result.suggestedPrompt);
        setStep("success");
      } else {
        setStep("fallback");
      }
    } catch {
      toast.error("Failed to analyze image. Please try again.");
      setStep("preview");
    }
  }

  function handleReset() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setAnalysisResult(null);
    setEditablePrompt("");
    setFbPrompt("");
    setFbProductName("");
    setFbProductType("");
    setFbSelectedStyles([]);
    setFbLighting("");
    setFbBackground("");
    setSaved(false);
    setStep("upload");
  }

  async function handleCopy(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Prompt copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleSave(text: string, name: string) {
    if (saved) return;
    try {
      await savePrompt({ text, productName: name });
      setSaved(true);
      toast.success("Prompt saved!");
    } catch {
      toast.error("Failed to save prompt.");
    }
  }

  function handleShare(text: string) {
    if (navigator.share) {
      navigator.share({ title: "PromptStudio", text }).catch(() => {});
    } else {
      handleCopy(text);
    }
  }

  function toggleStyle(s: string) {
    setFbSelectedStyles((prev) =>
      prev.includes(s)
        ? prev.filter((x) => x !== s)
        : prev.length < 3
          ? [...prev, s]
          : prev,
    );
  }

  function handleFallbackGenerate() {
    if (!fbProductType) {
      toast.error("Please select a product type.");
      return;
    }
    const stylePart =
      fbSelectedStyles.length > 0 ? fbSelectedStyles.join(", ") : "luxury";
    const namepart = fbProductName.trim()
      ? ` called '${fbProductName.trim()}'`
      : "";
    const lighting = fbLighting || "soft natural lighting";
    const background = fbBackground || "luxury marble background";
    const prompt = `Ultra realistic ${stylePart} product photography of a ${fbProductType}${namepart}, ${lighting}, ${background}, shallow depth of field, professional advertising photography, cinematic lighting, ultra detailed, 4K.`;
    setFbPrompt(prompt);
    setSaved(false);
    setStep("result");
  }

  const goldCorners = (
    <>
      <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-gold rounded-tl-xl" />
      <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-gold rounded-tr-xl" />
      <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-gold rounded-bl-xl" />
      <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-gold rounded-br-xl" />
    </>
  );

  const promptActions = (text: string, name: string) => (
    <div className="grid grid-cols-2 gap-2 pt-1">
      <Button
        data-ocid="ai_recognition.copy.button"
        variant="outline"
        onClick={() => handleCopy(text)}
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
        data-ocid="ai_recognition.save.button"
        variant="outline"
        onClick={() => handleSave(text, name)}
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
        data-ocid="ai_recognition.share.button"
        variant="outline"
        onClick={() => handleShare(text)}
        className="border-gold/40 text-gold hover:bg-gold/10 hover:border-gold font-body text-sm transition-all"
      >
        <Share2 className="mr-1.5 h-3.5 w-3.5" />
        Share
      </Button>
      <Button
        data-ocid="ai_recognition.regenerate.button"
        variant="outline"
        onClick={handleReset}
        className="border-gold/40 text-gold hover:bg-gold/10 hover:border-gold font-body text-sm transition-all"
      >
        <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
        New Photo
      </Button>
    </div>
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileSelected(e.target.files?.[0] ?? null)}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFileSelected(e.target.files?.[0] ?? null)}
      />

      <AnimatePresence mode="wait">
        {/* Step 1: Upload */}
        {step === "upload" && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <button
              data-ocid="ai_recognition.dropzone"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-xl border-2 border-dashed border-gold/40 bg-card p-10 flex flex-col items-center gap-4 hover:border-gold/70 hover:bg-gold/5 transition-all duration-300 cursor-pointer group"
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center gold-glow-sm group-hover:gold-glow transition-all"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.62 0.22 280 / 0.15), oklch(0.50 0.20 275 / 0.1))",
                }}
              >
                <ImagePlus className="h-7 w-7 text-gold" />
              </div>
              <div className="text-center">
                <p className="text-foreground font-body font-semibold text-base">
                  Upload Product Photo
                </p>
                <p className="text-muted-foreground font-body text-sm mt-1">
                  or tap to select from gallery
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-px flex-1 bg-border/50 w-12" />
                <span className="text-muted-foreground text-xs font-body">
                  or
                </span>
                <div className="h-px flex-1 bg-border/50 w-12" />
              </div>
              <p className="text-gold/70 font-body text-xs tracking-wide uppercase">
                ✦ AI will analyze & generate prompt
              </p>
            </button>

            <Button
              data-ocid="ai_recognition.upload_button"
              onClick={() => cameraInputRef.current?.click()}
              variant="outline"
              className="w-full h-12 border-gold/40 text-gold hover:bg-gold/10 hover:border-gold font-body"
            >
              <Camera className="mr-2 h-4 w-4" />
              Take a Photo with Camera
            </Button>
          </motion.div>
        )}

        {/* Step 2: Preview */}
        {step === "preview" && previewUrl && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="relative rounded-xl border border-gold/30 bg-card p-4 flex flex-col items-center gap-3 gold-glow-sm">
              <button
                type="button"
                onClick={handleReset}
                className="absolute top-3 right-3 w-7 h-7 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-border transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <img
                src={previewUrl}
                alt="Product preview"
                className="max-h-48 max-w-full rounded-lg object-contain"
              />
              <p className="text-muted-foreground font-body text-xs truncate max-w-full px-8">
                {file?.name}
              </p>
            </div>
            <Button
              data-ocid="ai_recognition.analyze.primary_button"
              onClick={handleAnalyze}
              className="w-full h-14 gold-gradient-bg text-primary-foreground font-body font-semibold text-base tracking-wide uppercase hover:opacity-90 transition-all duration-200 gold-glow"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Analyze Product
            </Button>
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-border/50 text-muted-foreground hover:border-gold/40 hover:text-gold font-body text-sm"
            >
              <RefreshCw className="mr-2 h-3.5 w-3.5" />
              Choose Different Photo
            </Button>
          </motion.div>
        )}

        {/* Step 3: Analyzing */}
        {step === "analyzing" && (
          <motion.div
            key="analyzing"
            data-ocid="ai_recognition.loading_state"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="rounded-xl border border-gold/30 bg-card p-10 flex flex-col items-center gap-6 gold-glow-sm"
          >
            {/* Pulsing dots */}
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-3 h-3 rounded-full"
                  style={{ background: "oklch(0.62 0.22 280)" }}
                  animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                  transition={{
                    duration: 1.2,
                    repeat: Number.POSITIVE_INFINITY,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={analyzingMsgIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="text-foreground font-body text-sm text-center"
              >
                {ANALYZING_MESSAGES[analyzingMsgIdx]}
              </motion.p>
            </AnimatePresence>
            <p className="text-muted-foreground font-body text-xs text-center">
              Please wait while AI analyzes your product
            </p>
          </motion.div>
        )}

        {/* Step 4a: Success */}
        {step === "success" && analysisResult && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Detection attributes */}
            <div className="relative rounded-xl border border-gold/40 bg-card p-5 space-y-3 gold-glow-sm">
              {goldCorners}
              <p className="text-xs uppercase tracking-widest text-gold font-body font-medium">
                ✦ Product Detected
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["Product", analysisResult.productType],
                    ["Color", analysisResult.color],
                    ["Material", analysisResult.material],
                    ["Category", analysisResult.category],
                    ["Style", analysisResult.style],
                  ] as [string, string][]
                ).map(([label, value]) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-gold/30 bg-gold/5 font-body text-xs"
                  >
                    <span className="text-gold/60">{label}:</span>
                    <span className="text-foreground capitalize">{value}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Editable prompt */}
            <div className="relative rounded-xl border border-gold/30 bg-card p-5 space-y-4 gold-glow-sm">
              {goldCorners}
              <p className="text-xs uppercase tracking-widest text-gold font-body font-medium">
                ✦ Generated Prompt
              </p>
              <Textarea
                data-ocid="ai_recognition.prompt_output.editor"
                value={editablePrompt}
                onChange={(e) => {
                  setEditablePrompt(e.target.value);
                  setSaved(false);
                }}
                className="bg-input border-border text-foreground font-body text-sm leading-relaxed min-h-32 resize-none focus:border-gold focus:ring-gold/30"
              />
              {promptActions(editablePrompt, analysisResult.productType)}
            </div>
          </motion.div>
        )}

        {/* Step 4b: Fallback */}
        {step === "fallback" && (
          <motion.div
            key="fallback"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-5"
          >
            {/* Warning */}
            <div
              data-ocid="ai_recognition.error_state"
              className="rounded-xl border border-gold/20 bg-gold/5 p-4 space-y-1"
            >
              <p className="text-gold font-body text-sm font-semibold">
                Couldn't identify the product automatically
              </p>
              <p className="text-muted-foreground font-body text-xs leading-relaxed">
                We couldn't confidently identify the product. Please enter the
                product name and select the style.
              </p>
            </div>

            {/* Product Name */}
            <div className="space-y-2">
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Product Name
              </Label>
              <Input
                data-ocid="ai_fallback.product_name.input"
                placeholder="e.g. Gold Jhumka, Silver Bracelet"
                value={fbProductName}
                onChange={(e) => setFbProductName(e.target.value)}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:border-gold focus:ring-gold/30 h-12 font-body"
              />
            </div>

            {/* Product Type */}
            <div className="space-y-2">
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Product Type
              </Label>
              <Select value={fbProductType} onValueChange={setFbProductType}>
                <SelectTrigger
                  data-ocid="ai_fallback.product_type.select"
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
            </div>

            {/* Style Multi-select */}
            <div className="space-y-2">
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Style{" "}
                <span className="text-muted-foreground normal-case tracking-normal">
                  (pick up to 3)
                </span>
              </Label>
              <div className="max-h-52 overflow-y-auto rounded-xl border border-border/50 bg-card p-3 space-y-3">
                {PHOTOGRAPHY_STYLE_GROUPS.map((group) => (
                  <div key={group.label}>
                    <p className="text-gold text-xs uppercase tracking-wider font-body mb-2">
                      {group.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.options.map((opt) => {
                        const isSelected = fbSelectedStyles.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            data-ocid="ai_fallback.style.toggle"
                            onClick={() => toggleStyle(opt)}
                            className={`px-2.5 py-1 rounded-full border font-body text-xs transition-all duration-200 ${
                              isSelected
                                ? "border-gold bg-gold/15 text-gold"
                                : "border-border/50 text-muted-foreground hover:border-gold/40 hover:text-foreground"
                            }`}
                          >
                            {isSelected && (
                              <Check className="inline h-2.5 w-2.5 mr-1" />
                            )}
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {fbSelectedStyles.length > 0 && (
                <p className="text-gold text-xs font-body">
                  Selected: {fbSelectedStyles.join(" · ")}
                </p>
              )}
            </div>

            {/* Lighting */}
            <div className="space-y-2">
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Lighting Style
              </Label>
              <Select value={fbLighting} onValueChange={setFbLighting}>
                <SelectTrigger
                  data-ocid="ai_fallback.lighting.select"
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
            </div>

            {/* Background */}
            <div className="space-y-2">
              <Label className="text-gold-muted text-xs uppercase tracking-widest font-body font-medium">
                Background Style
              </Label>
              <Select value={fbBackground} onValueChange={setFbBackground}>
                <SelectTrigger
                  data-ocid="ai_fallback.background.select"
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
            </div>

            <Button
              data-ocid="ai_fallback.generate.primary_button"
              onClick={handleFallbackGenerate}
              disabled={!fbProductType}
              className="w-full h-14 gold-gradient-bg text-primary-foreground font-body font-semibold text-base tracking-wide uppercase hover:opacity-90 transition-all duration-200 disabled:opacity-30 gold-glow"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Generate Prompt
            </Button>
          </motion.div>
        )}

        {/* Step 5: Fallback Result */}
        {step === "result" && fbPrompt && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="relative rounded-xl border border-gold/30 bg-card p-5 space-y-4 gold-glow-sm"
          >
            {goldCorners}
            <p className="text-xs uppercase tracking-widest text-gold font-body font-medium">
              ✦ Generated Prompt
            </p>
            <Textarea
              data-ocid="ai_recognition.prompt_output.editor"
              value={fbPrompt}
              onChange={(e) => {
                setFbPrompt(e.target.value);
                setSaved(false);
              }}
              className="bg-input border-border text-foreground font-body text-sm leading-relaxed min-h-32 resize-none focus:border-gold focus:ring-gold/30"
            />
            {promptActions(fbPrompt, fbProductName || fbProductType)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
