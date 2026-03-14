import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Prompt } from "../backend.d";
import { useActor } from "./useActor";

export function useListPrompts() {
  const { actor, isFetching } = useActor();
  return useQuery<Prompt[]>({
    queryKey: ["prompts"],
    queryFn: async () => {
      if (!actor) return [];
      const result = await actor.listPrompts();
      return [...result].sort((a, b) => Number(b.createdAt - a.createdAt));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSavePrompt() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      text,
      productName,
    }: { text: string; productName: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.savePrompt(text, productName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prompts"] });
    },
  });
}

export function useDeletePrompt() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deletePrompt(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prompts"] });
    },
  });
}
