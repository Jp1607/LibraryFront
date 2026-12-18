import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

const SIZE = 20

/** Page, order and filters of a list, kept in the address so that "back" and a reload find the same list. */
export function useListState(defaultSort = '') {
  const [params, setParams] = useSearchParams()
  const set = useCallback((changes: Record<string, string>) => {
    setParams(current => {
      const next = new URLSearchParams(current)
      if (!('page' in changes)) next.delete('page')
      for (const [name, value] of Object.entries(changes)) {
        if (value) next.set(name, value)
        else next.delete(name)
      }
      return next
    }, { replace: true })
  }, [setParams])
  return useMemo(() => {
    const page = Number(params.get('page') ?? 0)
    const sort = params.get('sort') ?? defaultSort
    return { page, sort, set, get: (name: string) => params.get(name) ?? '', paging: { page, size: SIZE, sort } }
  }, [params, defaultSort, set])
}

export type ListState = ReturnType<typeof useListState>
