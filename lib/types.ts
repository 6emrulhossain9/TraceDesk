export type ProficiencyLevel =
  | 'Beginner'
  | 'Elementary'
  | 'Intermediate'
  | 'Advanced'
  | 'Expert';

export type SkillStatus = 'Planned' | 'Learning' | 'Practicing' | 'Proficient' | 'Paused';
export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type LabPlatform =
  | 'TryHackMe'
  | 'Hack The Box'
  | 'PortSwigger Web Security Academy'
  | 'DVWA'
  | 'bWAPP'
  | 'LetsDefend'
  | 'Custom home lab'
  | 'Network experiment'
  | 'Linux experiment'
  | 'Windows investigation'
  | 'SIEM exercise'
  | 'Security research';

export type LabDifficulty = 'Beginner' | 'Easy' | 'Medium' | 'Hard' | 'Expert';
export type LabStatus = 'Planned' | 'In Progress' | 'Completed';

export type NoteContentType =
  | 'Technical note'
  | 'Linux command'
  | 'Networking concept'
  | 'Cybersecurity concept'
  | 'SIEM query'
  | 'Programming snippet'
  | 'Troubleshooting guide'
  | 'Cheat sheet'
  | 'Tutorial'
  | 'Research note'
  | 'Bookmark';

export type ProjectCategory =
  | 'Web development'
  | 'Cybersecurity'
  | 'AI and machine learning'
  | 'Automation'
  | 'Research'
  | 'Academic'
  | 'Personal experiment';

export type ProjectStatus =
  | 'Idea'
  | 'Planning'
  | 'In Progress'
  | 'Paused'
  | 'Completed'
  | 'Archived';

export type ApplicationStatus =
  | 'Interested'
  | 'Preparing'
  | 'Applied'
  | 'Assessment'
  | 'Interview'
  | 'Offer'
  | 'Rejected'
  | 'Withdrawn';

export type GoalHorizon = 'Daily' | 'Weekly' | 'Monthly' | 'Long-term';
export type TaskStatus = 'Todo' | 'In Progress' | 'Review' | 'Done';

export interface ResourceLink {
  label: string;
  url: string;
}

export interface SecurityFinding {
  title: string;
  vulnerabilityCategory: string;
  severity: 'Informational' | 'Low' | 'Medium' | 'High' | 'Critical';
  affectedComponent: string;
  description: string;
  evidence: string;
  potentialImpact: string;
  remediation: string;
  references: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  answer: string;
  prepared: boolean;
}

export interface RequiredDocument {
  id: string;
  name: string;
  status: 'Pending' | 'In Progress' | 'Ready';
}

export interface GoalMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface ProfileRecord {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  roleTitle: string;
  bio: string;
  targetRole: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
  interests: string[];
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  onboardingCompleted: boolean;
  starterLoaded: boolean;
}

export interface SkillCategoryRecord {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  isDefault: boolean;
}

export interface SkillRecord {
  id: string;
  categoryId: string | null;
  categoryName: string;
  name: string;
  description: string;
  currentProficiency: ProficiencyLevel;
  targetProficiency: ProficiencyLevel;
  status: SkillStatus;
  priority: PriorityLevel;
  startDate: string;
  targetDate: string;
  resources: ResourceLink[];
  personalNotes: string;
  isTemplate: boolean;
  updatedAt: string;
}

export interface SkillEvidenceRecord {
  id: string;
  skillId: string;
  title: string;
  evidenceType: string;
  summary: string;
  url: string;
  labId: string | null;
  projectId: string | null;
  loggedAt: string;
}

export interface LearningPathRecord {
  id: string;
  title: string;
  description: string;
  targetRole: string;
  isTemplate: boolean;
  updatedAt: string;
}

export interface LearningPathStepRecord {
  id: string;
  pathId: string;
  title: string;
  description: string;
  stageOrder: number;
  prerequisiteStepId: string | null;
  milestoneLabel: string;
  resources: ResourceLink[];
  skillId: string | null;
  isCompleted: boolean;
  completedAt: string;
}

export interface LabRecord {
  id: string;
  title: string;
  platform: LabPlatform;
  category: string;
  difficulty: LabDifficulty;
  status: LabStatus;
  dateCompleted: string;
  durationMinutes: number;
  objectives: string;
  toolsUsed: string[];
  technologies: string[];
  technicalNotes: string;
  challenges: string;
  methodology: string;
  findings: string;
  lessonsLearned: string;
  referencesList: ResourceLink[];
  relatedSkillIds: string[];
  securityFinding: SecurityFinding | null;
  isTemplate: boolean;
  updatedAt: string;
}

export interface NoteCategoryRecord {
  id: string;
  name: string;
  parentId: string | null;
  sortOrder: number;
}

export interface KnowledgeNoteRecord {
  id: string;
  categoryId: string | null;
  folderName: string;
  title: string;
  contentType: NoteContentType;
  content: string;
  summary: string;
  tags: string[];
  status: 'Draft' | 'Published';
  isFavorite: boolean;
  isArchived: boolean;
  isTemplate: boolean;
  updatedAt: string;
}

export interface ProjectRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  progress: number;
  startDate: string;
  deadline: string;
  techStack: string[];
  githubUrl: string;
  liveUrl: string;
  docsUrl: string;
  coverImage: string;
  problemStatement: string;
  implementation: string;
  challenges: string;
  solutions: string;
  outcomes: string;
  lessonsLearned: string;
  isPublic: boolean;
  isTemplate: boolean;
  updatedAt: string;
}

export interface ProjectTaskRecord {
  id: string;
  projectId: string;
  title: string;
  isCompleted: boolean;
  sortOrder: number;
}

export interface ProjectMilestoneRecord {
  id: string;
  projectId: string;
  title: string;
  targetDate: string;
  isCompleted: boolean;
}

export interface JobApplicationRecord {
  id: string;
  company: string;
  position: string;
  location: string;
  jobType: string;
  salaryRange: string;
  applicationUrl: string;
  appliedDate: string;
  deadline: string;
  status: ApplicationStatus;
  contactPerson: string;
  interviewDate: string;
  followUpDate: string;
  notes: string;
  updatedAt: string;
}

export interface InterviewRecord {
  id: string;
  applicationId: string | null;
  company: string;
  stageTitle: string;
  scheduledAt: string;
  technicalQuestions: InterviewQuestion[];
  hrQuestions: InterviewQuestion[];
  prepChecklist: ChecklistItem[];
  notes: string;
  feedback: string;
  improvementAreas: string;
}

export interface CareerGoalRecord {
  id: string;
  targetRole: string;
  requiredSkills: string[];
  currentSkills: string[];
  skillGaps: string[];
  targetSalary: string;
  targetLocation: string;
  timeline: string;
  notes: string;
}

export interface EducationApplicationRecord {
  id: string;
  university: string;
  program: string;
  country: string;
  tuition: string;
  scholarship: string;
  admissionRequirements: string;
  languageRequirements: string;
  deadline: string;
  requiredDocuments: RequiredDocument[];
  status: string;
  notes: string;
}

export interface GoalRecord {
  id: string;
  title: string;
  description: string;
  horizon: GoalHorizon;
  targetDate: string;
  progress: number;
  milestones: GoalMilestone[];
  status: 'Active' | 'Completed' | 'Paused';
  isTemplate: boolean;
}

export interface TaskRecord {
  id: string;
  title: string;
  notes: string;
  category: string;
  priority: PriorityLevel;
  status: TaskStatus;
  dueDate: string;
  recurrence: 'None' | 'Daily' | 'Weekly' | 'Monthly';
  isDailyMission: boolean;
  goalId: string | null;
  isTemplate: boolean;
  completedAt: string;
  updatedAt: string;
}

export interface SubtaskRecord {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  sortOrder: number;
}

export interface HabitRecord {
  id: string;
  name: string;
  description: string;
  cadence: 'Daily' | 'Weekdays' | 'Weekly';
  targetPerWeek: number;
}

export interface HabitEntryRecord {
  id: string;
  habitId: string;
  entryDate: string;
  completed: boolean;
}

export interface FocusSessionRecord {
  id: string;
  label: string;
  mode: 'Focus' | 'Short Break' | 'Long Break';
  durationMinutes: number;
  completedAt: string;
}

export interface AiConversationRecord {
  id: string;
  title: string;
  contextScopes: string[];
  updatedAt: string;
}

export interface AiMessageRecord {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  body: string;
  type: 'deadline' | 'task' | 'interview' | 'goal' | 'info';
  href: string;
  isRead: boolean;
  createdAt: string;
}

export interface WorkspaceSnapshot {
  profile: ProfileRecord;
  skillCategories: SkillCategoryRecord[];
  skills: SkillRecord[];
  skillEvidence: SkillEvidenceRecord[];
  learningPaths: LearningPathRecord[];
  learningPathSteps: LearningPathStepRecord[];
  labs: LabRecord[];
  noteCategories: NoteCategoryRecord[];
  notes: KnowledgeNoteRecord[];
  projects: ProjectRecord[];
  projectTasks: ProjectTaskRecord[];
  projectMilestones: ProjectMilestoneRecord[];
  jobApplications: JobApplicationRecord[];
  interviews: InterviewRecord[];
  careerGoals: CareerGoalRecord[];
  educationApplications: EducationApplicationRecord[];
  goals: GoalRecord[];
  tasks: TaskRecord[];
  subtasks: SubtaskRecord[];
  habits: HabitRecord[];
  habitEntries: HabitEntryRecord[];
  focusSessions: FocusSessionRecord[];
  notifications: NotificationRecord[];
}
