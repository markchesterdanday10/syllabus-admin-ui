import { SchoolYearSummary } from './school-year.model';
import { SubjectSummary } from './subject.model';
import { Syllabus, SyllabusStatus } from './syllabus.model';
import { Department } from './user.model';

export interface DashboardSummary {
  syllabiByStatus: { status: SyllabusStatus; count: number }[];
  usersByDepartment: { department: Department; count: number }[];
  syllabiBySchoolYear: { schoolYear: SchoolYearSummary; count: number }[];
  syllabiBySubject: { subject: SubjectSummary; count: number }[];
  /** The five most recently updated syllabi. */
  recentSyllabi: Syllabus[];
}
