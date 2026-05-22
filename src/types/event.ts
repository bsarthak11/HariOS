export type EventType = "note" | "screenshot" | "app_usage";

export type HariEvent = {
  id: string;
  type: EventType;
  timestamp: string;
  content: string;
  metadata: string;
};

export type NewEventInput = {
  type: EventType;
  content: string;
  metadata?: Record<string, unknown>;
  timestamp?: string;
};
