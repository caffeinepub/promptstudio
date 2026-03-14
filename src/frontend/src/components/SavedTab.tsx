import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeletePrompt, useListPrompts } from "@/hooks/useQueries";
import {
  BookmarkX,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Prompt } from "../backend.d";

function timeAgo(timestamp: bigint): string {
  const ms = Number(timestamp / 1_000_000n);
  const seconds = Math.floor((Date.now() - ms) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function PromptCard({
  prompt,
  index,
  onDelete,
}: { prompt: Prompt; index: number; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(prompt.text);
    setCopied(true);
    toast.success("Copied!");
    setTimeout(() => setCopied(false), 2000);
  }

  const ocidSuffix = `.${index}`;

  return (
    <motion.div
      data-ocid={`saved.item.${index}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="relative rounded-xl border border-border/50 bg-card p-4 space-y-3 hover:border-gold/30 transition-colors duration-200"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-xs uppercase tracking-widest text-gold font-body font-medium truncate">
            {prompt.productName || "Product"}
          </p>
          <p className="text-muted-foreground text-[10px] font-body mt-0.5">
            {timeAgo(prompt.createdAt)}
          </p>
        </div>
        <div className="flex gap-1 shrink-0">
          <Button
            data-ocid={`copy${ocidSuffix}.button`}
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="h-7 w-7 text-gold/60 hover:text-gold hover:bg-gold/10"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </Button>
          <Button
            data-ocid={`delete.button${ocidSuffix}`}
            variant="ghost"
            size="icon"
            onClick={onDelete}
            className="h-7 w-7 text-destructive/60 hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="relative">
        <p
          className={`text-foreground/80 font-body text-sm leading-relaxed ${
            !expanded ? "line-clamp-3" : ""
          }`}
        >
          {prompt.text}
        </p>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="mt-1 flex items-center gap-1 text-gold/60 hover:text-gold text-xs font-body transition-colors"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3 w-3" /> Show less
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3" /> Show more
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

export default function SavedTab() {
  const { data: prompts, isLoading } = useListPrompts();
  const { mutateAsync: deletePrompt } = useDeletePrompt();

  async function handleDelete(id: bigint) {
    try {
      await deletePrompt(id);
      toast.success("Prompt deleted.");
    } catch {
      toast.error("Failed to delete prompt.");
    }
  }

  if (isLoading) {
    return (
      <div data-ocid="saved.loading_state" className="space-y-4 pb-12">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-border/50 bg-card p-4 space-y-3"
          >
            <Skeleton className="h-3 w-24 bg-muted" />
            <Skeleton className="h-3 w-full bg-muted" />
            <Skeleton className="h-3 w-3/4 bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (!prompts || prompts.length === 0) {
    return (
      <motion.div
        data-ocid="saved.empty_state"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-20 space-y-4"
      >
        <div className="w-16 h-16 rounded-2xl border border-gold/20 bg-card flex items-center justify-center">
          <BookmarkX className="h-7 w-7 text-gold/40" />
        </div>
        <p className="font-display text-lg text-foreground/70 text-center">
          No saved prompts yet
        </p>
        <p className="text-muted-foreground text-sm font-body text-center">
          Generate one and save it here.
        </p>
      </motion.div>
    );
  }

  return (
    <div data-ocid="saved.list" className="space-y-3 pb-12">
      <AnimatePresence mode="popLayout">
        {prompts.map((prompt, i) => (
          <PromptCard
            key={prompt.id.toString()}
            prompt={prompt}
            index={i + 1}
            onDelete={() => handleDelete(prompt.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
