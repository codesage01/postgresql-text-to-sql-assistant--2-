export type DatabaseId = 'ecommerce_db' | 'saas_billing_db' | 'hr_payroll_db' | 'custom_db';

export interface ColumnDefinition {
  name: string;
  type: string;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
  references?: string; // e.g. "users(id)"
  nullable?: boolean;
  description?: string;
}

export interface TableDefinition {
  name: string;
  description: string;
  columns: ColumnDefinition[];
  sampleData?: Record<string, any>[];
  rowCount?: number;
}

export interface DatabaseSchema {
  id: DatabaseId;
  name: string;
  description: string;
  tables: TableDefinition[];
  suggestedPrompts: string[];
}

export interface ClarificationQuestion {
  id: string;
  question: string;
  reasoning: string;
  options: string[];
}

export interface ChartConfig {
  type: 'bar' | 'line' | 'pie' | 'table';
  xAxisKey?: string;
  yAxisKeys?: string[];
  title?: string;
}

export interface GeneratedSqlResponse {
  isAmbiguous: boolean;
  clarificationQuestions?: ClarificationQuestion[];
  sql?: string;
  explanation?: string;
  assumptions?: string[];
  chartRecommendation?: ChartConfig;
  suggestedFollowUps?: string[];
}

export interface ExecutionResult {
  columns: string[];
  rows: Record<string, any>[];
  rowCount: number;
  executionTimeMs: number;
  sql: string;
  databaseId: DatabaseId;
  error?: string;
}

export interface QueryHistoryItem {
  id: string;
  timestamp: number;
  prompt: string;
  sql: string;
  databaseId: DatabaseId;
  rowCount: number;
  executionTimeMs: number;
  isFavorite?: boolean;
  explanation?: string;
  chartRecommendation?: ChartConfig;
}

export interface UserAuth {
  isLoggedIn: boolean;
  isDemoMode: boolean;
  user?: {
    name: string;
    email: string;
    organization: string;
    plan: 'demo' | 'pro' | 'enterprise';
  };
  customPostgresConfig?: {
    host: string;
    port: number;
    database: string;
    username: string;
    ssl: boolean;
    connectionString?: string;
  };
}
