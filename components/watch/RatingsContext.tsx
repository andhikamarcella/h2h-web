"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  computeRatingSummary,
  emptyRatingCounts,
  sumRatingCounts,
  type RatingCounts,
  type RatingsDbDriver,
  type RatingsSnapshotResponse,
  type RatingSummary,
  type RatingValue,
} from "@/lib/watch/ratings-types";

const VOTER_ID_KEY = "h2h_heartflix_voter_v1";
const RATINGS_CACHE_KEY = "h2h_heartflix_ratings_cache_v1";

function generateVoterId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `s2u_${crypto.randomUUID().replace(/-/g, "").slice(0, 24)}`;
  }
  const ts = new Date().getTime().toString(36);
  return `s2u_${ts}_${Math.floor(Math.random() * 1e9).toString(36)}`;
}

interface RatingsContextValue {
  items: Record<string, RatingCounts>;
  myVotes: Record<string, RatingValue>;
  dbDriver: RatingsDbDriver;
  synced: boolean;
  getMyVote: (targetKey: string) => RatingValue;
  getSummary: (targetKey: string) => RatingSummary;
  getAggregatedSummary: (
    parentKey: string,
    childTargetKeys: string[],
  ) => RatingSummary;
  rateTarget: (targetKey: string, nextRating: RatingValue) => Promise<void>;
}

const RatingsContext = createContext<RatingsContextValue | null>(null);

export function RatingsProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Record<string, RatingCounts>>({});
  const [myVotes, setMyVotes] = useState<Record<string, RatingValue>>({});
  const [dbDriver, setDbDriver] = useState<RatingsDbDriver>("server-file");
  const [synced, setSynced] = useState(false);

  const voterIdRef = useRef<string>("");
  const myVotesRef = useRef<Record<string, RatingValue>>({});

  useEffect(() => {
    myVotesRef.current = myVotes;
  }, [myVotes]);

  // 1. Hydrate local voterId + cached snapshot, then pull live global DB snapshot
  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      let vid = "";
      try {
        vid = window.localStorage.getItem(VOTER_ID_KEY) || "";
        if (!vid || vid.length < 8) {
          vid = generateVoterId();
          window.localStorage.setItem(VOTER_ID_KEY, vid);
        }
        voterIdRef.current = vid;

        const rawCache = window.localStorage.getItem(RATINGS_CACHE_KEY);
        if (rawCache) {
          const parsed = JSON.parse(rawCache) as {
            items?: Record<string, RatingCounts>;
            myVotes?: Record<string, RatingValue>;
          };
          if (parsed.items && typeof parsed.items === "object") {
            setItems(parsed.items);
          }
          if (parsed.myVotes && typeof parsed.myVotes === "object") {
            setMyVotes(parsed.myVotes);
            myVotesRef.current = parsed.myVotes;
          }
        }
      } catch {
        vid = generateVoterId();
        voterIdRef.current = vid;
      }

      void fetch(`/api/watch/ratings?voterId=${encodeURIComponent(vid)}`, {
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: RatingsSnapshotResponse | null) => {
          if (cancelled || !data) return;
          setDbDriver(data.driver);
          setItems((prev) => ({ ...prev, ...data.items }));
          if (data.myVotes && Object.keys(data.myVotes).length > 0) {
            setMyVotes((prev) => {
              const merged = { ...prev, ...data.myVotes };
              myVotesRef.current = merged;
              return merged;
            });
          }
          setSynced(true);
        })
        .catch(() => {
          // Keep cached ratings silently on offline/transient error
        });
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Persist local cache whenever items/myVotes update
  useEffect(() => {
    if (Object.keys(items).length === 0 && Object.keys(myVotes).length === 0) {
      return;
    }
    try {
      window.localStorage.setItem(
        RATINGS_CACHE_KEY,
        JSON.stringify({ items, myVotes }),
      );
    } catch {
      // Ignore quota errors
    }
  }, [items, myVotes]);

  const getMyVote = useCallback(
    (targetKey: string): RatingValue => myVotes[targetKey] ?? "none",
    [myVotes],
  );

  const getSummary = useCallback(
    (targetKey: string): RatingSummary => computeRatingSummary(items[targetKey]),
    [items],
  );

  const getAggregatedSummary = useCallback(
    (parentKey: string, childTargetKeys: string[]): RatingSummary => {
      const combined = sumRatingCounts([
        items[parentKey],
        ...childTargetKeys.map((k) => items[k]),
      ]);
      return computeRatingSummary(combined);
    },
    [items],
  );

  const rateTarget = useCallback(
    async (targetKey: string, requestedRating: RatingValue) => {
      let vid = voterIdRef.current;
      if (!vid) {
        vid = generateVoterId();
        voterIdRef.current = vid;
        try {
          window.localStorage.setItem(VOTER_ID_KEY, vid);
        } catch {
          // ignore
        }
      }

      const prevVote: RatingValue = myVotesRef.current[targetKey] ?? "none";
      const finalRating: RatingValue =
        prevVote === requestedRating ? "none" : requestedRating;

      // Optimistic local state update
      const nextVotes = { ...myVotesRef.current };
      if (finalRating === "none") delete nextVotes[targetKey];
      else nextVotes[targetKey] = finalRating;
      myVotesRef.current = nextVotes;
      setMyVotes(nextVotes);

      setItems((prev) => {
        const cur: RatingCounts = prev[targetKey]
          ? { ...prev[targetKey] }
          : emptyRatingCounts();
        if (prevVote !== "none") {
          cur[prevVote] = Math.max(0, cur[prevVote] - 1);
        }
        if (finalRating !== "none") {
          cur[finalRating] += 1;
        }
        return { ...prev, [targetKey]: cur };
      });

      // Sync to global server database
      try {
        const res = await fetch("/api/watch/ratings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetKey,
            rating: finalRating,
            voterId: vid,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          driver?: RatingsDbDriver;
          counts?: RatingCounts;
          myVote?: RatingValue;
        };
        if (data.driver) setDbDriver(data.driver);
        if (data.counts) {
          setItems((prev) => ({ ...prev, [targetKey]: data.counts! }));
        }
        setSynced(true);
      } catch {
        // Optimistic state stays cached locally until next sync
      }
    },
    [],
  );

  const value = useMemo<RatingsContextValue>(
    () => ({
      items,
      myVotes,
      dbDriver,
      synced,
      getMyVote,
      getSummary,
      getAggregatedSummary,
      rateTarget,
    }),
    [
      items,
      myVotes,
      dbDriver,
      synced,
      getMyVote,
      getSummary,
      getAggregatedSummary,
      rateTarget,
    ],
  );

  return (
    <RatingsContext.Provider value={value}>{children}</RatingsContext.Provider>
  );
}

export function useRatings(): RatingsContextValue {
  const ctx = useContext(RatingsContext);
  if (!ctx) {
    throw new Error("useRatings must be used inside RatingsProvider");
  }
  return ctx;
}
