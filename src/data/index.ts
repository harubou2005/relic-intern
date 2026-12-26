import type { Repository } from './repository'
import { mockRepository } from './mock/mockRepository'

/** ★ Supabase 連携時はここを supabaseRepository に差し替える */
export const repository: Repository = mockRepository
