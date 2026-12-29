export const SCHOOL_YEAR_STATUSES = ['open', 'closed'] as const;
export type SchoolYearStatus = (typeof SCHOOL_YEAR_STATUSES)[number];

export interface SchoolYear {
  id: string;
  /** Derived by the server from the dates, for example "SY 2026-2027". */
  title: string;
  /** Calendar date, `YYYY-MM-DD`. */
  startDate: string;
  /** Calendar date, `YYYY-MM-DD`. */
  endDate: string;
  status: SchoolYearStatus;
  createdAt: string;
}

export type SchoolYearSummary = Pick<SchoolYear, 'id' | 'title'>;

export type SaveSchoolYearRequest = Pick<SchoolYear, 'startDate' | 'endDate' | 'status'>;
