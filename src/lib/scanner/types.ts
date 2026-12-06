export type Category = "seo" | "links" | "accessibility" | "performance" | "best_practices";
export type Severity = "critical" | "warning" | "info";

export interface Issue {
  page_url: string | null;
  category: Category;
  severity: Severity;
  code: string;
  title: string;
  detail?: string;
}

export interface PageResult {
  url: string;
  status_code: number | null;
  title: string | null;
  meta_description: string | null;
  h1_count: number;
  word_count: number;
  load_ms: number | null;
  issue_count: number;
}

export interface Scores {
  performance?: number;
  accessibility?: number;
  seo?: number;
  best_practices?: number;
  overall?: number;
}
