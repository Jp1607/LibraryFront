import type { Book, BookDetail, CurrentUser, Student, StudentDetail } from '../types/api'

/** Made-up records in the shape the server sends. */

export const LIBRARIAN: CurrentUser = { id: 2, username: 'biblioteca', displayName: 'Balcão', role: 'LIBRARIAN', mustChangePassword: false }

export function reader(id: number, fullName: string, extra: Partial<Student> = {}): Student {
  return { id, fullName, registrationNumber: null, classGroup: '5A', contact: null, active: true, guardian: null, ...extra }
}

export function readerDetail(student: Student): StudentDetail {
  return {
    student, address: null, guardians: [], totalLoans: 0, booksRead: 0, reservations: [], reviewNote: null,
    borrowing: { allowed: true, code: null, reason: null, activeLoans: 0, overdueLoans: 0, maxActive: 3 },
  }
}

export function book(id: number, title: string, codes: string[] = []): Book {
  return {
    id, title, subtitle: null, authors: ['Autor Exemplo'], categories: [], isbn: null, publisher: null, publicationYear: null,
    codes, shelves: [], totalCopies: codes.length, availableCopies: codes.length, waiting: 0,
  }
}

export function bookDetail(value: Book): BookDetail {
  return { book: value, copies: [], queue: [] }
}
