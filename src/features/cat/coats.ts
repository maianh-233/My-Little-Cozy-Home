import type { CoatId } from '../../types/game'

/** Các màu lông theo thứ tự hiện trong bảng chọn. */
export const COAT_IDS: readonly CoatId[] = ['ginger', 'cream', 'tabby', 'choco', 'smoky']
export const DEFAULT_COAT: CoatId = 'ginger'

export const isCoat = (v: unknown): v is CoatId => typeof v === 'string' && (COAT_IDS as readonly string[]).includes(v)
