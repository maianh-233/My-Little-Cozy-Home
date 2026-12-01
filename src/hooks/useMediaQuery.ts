import { useSyncExternalStore } from 'react'

/** Trả về true khi media query đang khớp, tự cập nhật khi xoay/đổi cỡ màn hình. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Đủ chỗ để bày hết các nút chức năng thành một hàng. */
export const WIDE_HUD = '(min-width: 1024px) and (min-height: 521px)'
/** Điện thoại cầm dọc. */
export const PHONE_PORTRAIT = '(max-width: 640px) and (orientation: portrait)'
/** Thiết bị cảm ứng (không có chuột). */
export const TOUCH = '(hover: none) and (pointer: coarse)'
