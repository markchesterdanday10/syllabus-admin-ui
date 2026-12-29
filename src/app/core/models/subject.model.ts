export interface Subject {
  id: string;
  courseCode: string;
  title: string;
  description: string;
  creditUnits: number;
  createdAt: string;
  updatedAt: string;
}

export type SubjectSummary = Pick<Subject, 'id' | 'courseCode' | 'title'>;

export type SaveSubjectRequest = Pick<
  Subject,
  'courseCode' | 'title' | 'description' | 'creditUnits'
>;
