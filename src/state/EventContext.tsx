import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AppState, Platform } from "react-native";
import * as MediaLibrary from "expo-media-library";
import { getEvents, initDatabase, insertEvent, searchEvents, debugInsertPastEvent } from "../db/database";
import { runDay2Ingest } from "../services/day2Ingest";
import { HariEvent, NewEventInput } from "../types/event";

type EventContextValue = {
  events: HariEvent[];
  refreshEvents: () => void;
  addEvent: (input: NewEventInput) => void;
  runSearch: (query: string) => HariEvent[];
  triggerDebugMemory: () => void;
};

const EventContext = createContext<EventContextValue | undefined>(undefined);

export function EventProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<HariEvent[]>([]);

  const refreshEvents = useCallback(() => {
    setEvents(getEvents());
  }, []);

  const addEvent = useCallback(
    (input: NewEventInput) => {
      insertEvent(input);
      refreshEvents();
    },
    [refreshEvents]
  );

  const triggerDebugMemory = useCallback(() => {
    debugInsertPastEvent();
    refreshEvents();
  }, [refreshEvents]);

  const runSearch = useCallback((query: string) => searchEvents(query), []);

  useEffect(() => {
    initDatabase();
    refreshEvents();
  }, [refreshEvents]);

  useEffect(() => {
    if (Platform.OS !== "android") {
      return;
    }

    let cancelled = false;

    const ingest = () => {
      if (cancelled) {
        return;
      }
      void runDay2Ingest((input) => insertEvent(input)).finally(() => {
        if (!cancelled) {
          refreshEvents();
        }
      });
    };

    ingest();

    const appSub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        ingest();
      }
    });

    const mediaSub = MediaLibrary.addListener(() => {
      ingest();
    });

    return () => {
      cancelled = true;
      appSub.remove();
      mediaSub.remove();
    };
  }, [refreshEvents]);

  const value = useMemo(
    () => ({
      events,
      refreshEvents,
      addEvent,
      runSearch,
      triggerDebugMemory
    }),
    [events, refreshEvents, addEvent, runSearch, triggerDebugMemory]
  );

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>;
}

export function useEvents(): EventContextValue {
  const ctx = useContext(EventContext);
  if (!ctx) {
    throw new Error("useEvents must be used within EventProvider");
  }
  return ctx;
}
