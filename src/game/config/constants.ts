/** Kích thước thế giới game (tọa độ logic). */
export const WORLD_W = 1280
export const WORLD_H = 720

/**
 * Hệ số phân giải: canvas thật lớn gấp RES lần và camera phóng to RES lần,
 * texture cũng được vẽ ở RES lần. Nhờ vậy hình vẽ luôn sắc nét khi co giãn.
 */
export const RES = 2

/**
 * Vùng sàn mèo được đi lại (vị trí chân mèo).
 * Dải sàn phía dưới (y > 600) để trống vì thanh hành động nằm đè lên đó.
 */
export const FLOOR = { left: 150, right: 1150, top: 515, bottom: 595 } as const

export const SPOTS = {
  bed: { x: 250, y: 562 },
  bowl: { x: 1050, y: 585 },
  yarnStart: { x: 780, y: 575 },
} as const

export const FONT = '"Nunito", "Segoe UI", sans-serif'
