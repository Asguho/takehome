import type { IsoTimestampString } from "../dates/index.js";

export interface HealthResponse {
  status: "ok" | "error";
  timestamp: IsoTimestampString;
}

export interface ApiError {
  message: string;
  code: number;
}
