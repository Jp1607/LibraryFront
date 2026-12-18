import { useQuery } from '@tanstack/react-query'
import type { AppInfo } from '../types/api'
import { api } from './requests'

/** Small reads shared by several screens. */

export const useAppInfo = () =>
  useQuery({ queryKey: ['app-info'], queryFn: () => api.get<AppInfo>('/app-info'), staleTime: Infinity })

export const useClassGroups = () =>
  useQuery({ queryKey: ['class-groups'], queryFn: () => api.get<string[]>('/students/class-groups') })

export const useGenres = () =>
  useQuery({ queryKey: ['genres'], queryFn: () => api.get<{ id: number; name: string }[]>('/categories') })
