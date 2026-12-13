import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes (formerly cacheTime)
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors
        if (error instanceof Response && error.status >= 400 && error.status < 500) {
          return false;
        }
        return failureCount < 3;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
      retryDelay: 1000,
    },
  },
});

// Query keys factory
export const queryKeys = {
  // VTT scenes
  vttScenes: () => ["vtt", "scenes"] as const,
  vttScene: (id: string) => ["vtt", "scene", id] as const,

  // Characters
  vttCharacters: () => ["vtt", "characters"] as const,
  vttCharacter: (id: string) => ["vtt", "character", id] as const,

  // AI generation
  generateScene: (description: string) => ["ai", "generate-scene", description] as const,
  narrateTurn: (params: { sceneName: string; round: number }) => ["ai", "narrate-turn", params] as const,

  // Campaign
  campaignProgress: () => ["campaign", "progress"] as const,
  campaignClues: () => ["campaign", "clues"] as const,
} as const;

// Helper to call Supabase Edge Functions
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

async function callEdgeFunction<T>(functionName: string, body: unknown): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/${functionName}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "X-Lovable-AIG-SDK": "vercel-ai-sdk",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Unknown error" }));
    throw new Error(error.message ?? `HTTP ${response.status}`);
  }

  return response.json();
}

// API functions
export const api = {
  // Generate VTT scene via AI
  generateScene: (description: string, sceneName: string) =>
    callEdgeFunction<{ config: unknown }>("generate-vtt-scene", { description, sceneName }),

  // Narrate turn via AI
  narrateTurn: (params: {
    actions: string;
    sceneName?: string;
    round?: number;
    actorName?: string | null;
    lastAction?: string | null;
    fighters: Array<{
      name: string;
      side: "hero" | "enemy";
      hp: number;
      maxHp: number;
      weakness?: string | null;
      staggered?: boolean;
      title?: string | null;
      bio?: string | null;
    }>;
  }) => callEdgeFunction<{ narration: string }>("narrate-turn", params),

  // MCP function
  mcpCall: (method: string, params: unknown) =>
    callEdgeFunction<unknown>("mcp", { method, params }),
};

// React Query hooks
export const useGenerateScene = () => {
  // Would use useMutation from @tanstack/react-query
  // This is a placeholder for the actual hook implementation
  return {
    mutate: api.generateScene,
    mutateAsync: api.generateScene,
  };
};

export const useNarrateTurn = () => {
  return {
    mutate: api.narrateTurn,
    mutateAsync: api.narrateTurn,
  };
};