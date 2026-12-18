import { z } from 'zod'
import type { BookDetail } from '../../types/api'

/** The same rule as CopyRequest.NUMBER_REGEX on the server. */
const CODE = /^[A-Za-z0-9][A-Za-z0-9./_-]{0,31}$/
export const CODE_MESSAGE = 'Use letras sem acento, números, ponto, barra ou hífen, sem espaços'

export function splitCodes(text: string) {
  return text.split(/[,;\s]+/).filter(Boolean)
}

function isbnIsValid(raw: string) {
  const isbn = raw.replace(/[\s-]/g, '').toUpperCase()
  const digits = [...isbn].map(c => (c === 'X' ? 10 : Number(c)))
  if (/^\d{9}[\dX]$/.test(isbn)) return digits.reduce((sum, d, i) => sum + d * (10 - i), 0) % 11 === 0
  return /^97[89]\d{10}$/.test(isbn) && digits.reduce((sum, d, i) => sum + d * (i % 2 ? 3 : 1), 0) % 10 === 0
}

/** @param withCode a title with several copies keeps its codes on its own page */
export const bookSchema = (withCode: boolean) => z.object({
  title: z.string().trim().min(1, 'Informe o nome do livro').max(255, 'Nome longo demais'),
  authors: z.array(z.string().max(255, 'Nome longo demais')).max(20, 'Use até 20 autores'),
  code: z.string().trim().refine(code => !withCode || code !== '', 'Informe o código').refine(code => code === '' || CODE.test(code), CODE_MESSAGE),
  genres: z.array(z.string().max(255, 'Nome longo demais')).max(20, 'Use até 20 gêneros'),
  shelf: z.string().max(64, 'Use até 64 letras'),
  otherCodes: z.string().refine(text => splitCodes(text).every(code => CODE.test(code)), CODE_MESSAGE),
  subtitle: z.string().max(255, 'Subtítulo longo demais'),
  isbn: z.string().trim().refine(isbn => !isbn || isbnIsValid(isbn), 'ISBN inválido: confira os números digitados'),
  publisher: z.string().max(255, 'Nome longo demais'),
  year: z.string().trim().refine(year => !year || /^(1\d{3}|20\d{2})$/.test(year), 'Use quatro números, por exemplo 1998'),
})

export type BookFormValues = z.infer<ReturnType<typeof bookSchema>>

export function toBookForm(detail: BookDetail | undefined, code: string): BookFormValues {
  const book = detail?.book
  return {
    title: book?.title ?? '', authors: book?.authors ?? [], code, genres: book?.categories ?? [], shelf: book?.shelves[0] ?? '', otherCodes: '',
    subtitle: book?.subtitle ?? '', isbn: book?.isbn ?? '', publisher: book?.publisher ?? '', year: book?.publicationYear ? String(book.publicationYear) : '',
  }
}
