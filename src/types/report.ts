export interface Report {
  id: string;
  title: string;
  category: string;
  description?: string;
  location_name: string;
  latitude: number;
  longitude: number;
  severity: number; // 1 to 5
  accessibility_impact: number; // 1 to 5
  location_importance: number; // 1 to 5
  report_count: number;
  priority_score: number;
  status: 'reported' | 'reviewing' | 'fixed';
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export type ReportInput = Omit<
  Report,
  'id' | 'report_count' | 'priority_score' | 'status' | 'created_at' | 'updated_at'
>;
