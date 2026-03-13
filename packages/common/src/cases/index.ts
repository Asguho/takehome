
import type { LocalDateString } from "../dates/index.js";

export interface Case {
  id: string;
  reference: string;
  debtor_name: string;
  created_at: LocalDateString;
}

export interface CreateCaseInput {
  reference: string;
  debtor_name: string;
  created_at: LocalDateString;
}
