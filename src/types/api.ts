/** What the server sends and expects (com.library.Model.DTO). Dates are ISO strings without time zone. */

export interface Page<T> {
  rows: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface LoanSettings {
  periodDays: number
  maxActive: number
  maxRenewals: number
}

export interface AppInfo {
  libraryName: string
  demo: boolean
  loanPeriodDays: number
  maxRenewals: number
  maxActiveLoans: number
  version: string
}

export type Role = 'ADMIN' | 'LIBRARIAN'

export interface CurrentUser {
  id: number
  username: string
  displayName: string | null
  role: Role
  mustChangePassword: boolean
}

export interface StaffUser extends CurrentUser {
  active: boolean
  hasPassword: boolean
}

export interface Book {
  id: number
  title: string
  subtitle: string | null
  authors: string[]
  categories: string[]
  isbn: string | null
  publisher: string | null
  publicationYear: number | null
  codes: string[]
  shelves: string[]
  totalCopies: number
  availableCopies: number
  waiting: number
}

export type CopyStatus = 'AVAILABLE' | 'ON_LOAN' | 'LOST' | 'DAMAGED' | 'WITHDRAWN'

/** One physical book. "patrimonialNumber" is what the screens call "Código" and "shelf" is "Localização". */
export interface Copy {
  id: number
  patrimonialNumber: string
  shelf: string | null
  status: CopyStatus
  notes: string | null
  reviewNote: string | null
  bookId: number
  bookTitle: string
  loan: Loan | null
}

export interface BookDetail {
  book: Book
  copies: Copy[]
  queue: Reservation[]
}

export interface CopyLookup {
  copy: Copy
  book: Book
  nextReservation: Reservation | null
}

/** Lending by title: a matching title with every copy. */
export interface CopyTitle {
  book: Book
  copies: Copy[]
}

export type LoanOutcome = 'RETURNED' | 'DAMAGED' | 'LOST'

export interface Loan {
  id: number
  copyId: number
  patrimonialNumber: string
  bookId: number
  bookTitle: string
  studentId: number
  studentName: string
  registrationNumber: string | null
  classGroup: string | null
  borrowedAt: string
  dueDate: string
  returnedAt: string | null
  status: 'active' | 'overdue' | 'returned'
  daysLate: number
  renewalCount: number
  renewalsLeft: number
  outcome: LoanOutcome | null
  notes: string | null
}

export interface ReturnResult {
  loan: Loan
  nextReservation: Reservation | null
}

export interface LoanContact {
  loan: Loan
  studentContact: string | null
  guardianName: string | null
  guardianRelationship: string | null
  guardianContact: string | null
}

export interface Reservation {
  id: number
  bookId: number
  bookTitle: string
  studentId: number
  studentName: string
  registrationNumber: string | null
  classGroup: string | null
  createdAt: string
  status: string
  position: number | null
  readyAt: string | null
  closedAt: string | null
}

export interface Guardian {
  fullName: string
  relationship: string | null
  contact: string | null
  email: string | null
}

/** A reader ("Leitor" on screen). */
export interface Student {
  id: number
  registrationNumber: string | null
  fullName: string
  classGroup: string | null
  contact: string | null
  active: boolean
  guardian: Guardian | null
}

export interface StudentDetail {
  student: Student
  address: string | null
  guardians: Guardian[]
  borrowing: { allowed: boolean; code: string | null; reason: string | null; activeLoans: number; overdueLoans: number; maxActive: number }
  totalLoans: number
  booksRead: number
  reservations: Reservation[]
  /** Set by the update from the old system when something needs a person to check it; cleared on save. */
  reviewNote: string | null
}

export interface Dashboard {
  titles: number
  copies: number
  availableCopies: number
  activeLoans: number
  overdueLoans: number
  activeStudents: number
  reservationsWaiting: number
  reservationsReady: number
  loansToday: number
  returnsToday: number
  copiesToReview: number
  topOverdue: LoanContact[]
}

/** One line of "Melhores leitores". Readers with the same number of titles share the position (1, 2, 2, 4). */
export interface ReaderCount {
  position: number
  studentId: number
  fullName: string
  classGroup: string | null
  /** Distinct titles read (returned, not lost). */
  booksRead: number
  loansReturned: number
}

export interface ActivityEntry {
  id: number
  occurredAt: string
  username: string | null
  activity: string
  activityLabel: string
  bookId: number | null
  bookTitle: string | null
  studentId: number | null
  studentName: string | null
  summary: string | null
}

export interface ImportField {
  id: string
  label: string
  required: boolean
  /** Several file columns may feed this field (authors, genres). */
  multi: boolean
}

export interface ImportFileColumn {
  index: number
  header: string
  samples: string[]
}

export interface ImportColumns {
  sheets: string[]
  sheet: string | null
  lineCount: number
  columns: ImportFileColumn[]
  fields: ImportField[]
  suggestions: Record<string, number[]>
}

export interface ImportRow {
  line: number
  action: 'CREATE' | 'UPDATE' | 'SKIP' | 'ERROR'
  values: Record<string, string>
  errors: string[]
  warnings: string[]
}

export interface ImportResult {
  columns: string[]
  ignoredColumns: string[]
  total: number
  toCreate: number
  toUpdate: number
  toSkip: number
  withErrors: number
  committed: boolean
  rows: ImportRow[]
}
