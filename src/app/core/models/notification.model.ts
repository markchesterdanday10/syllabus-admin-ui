export type NotificationType = 'syllabus-status-changed';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  syllabusId: string;
  read: boolean;
  createdAt: string;
}
