import type { Location } from '../../types/game'

/** Kích thước thế giới game (tọa độ logic). */
export const WORLD_W = 1280
export const WORLD_H = 720

/**
 * Hệ số phân giải: canvas thật lớn gấp RES lần và camera phóng to RES lần,
 * texture cũng được vẽ ở RES lần. Nhờ vậy hình vẽ luôn sắc nét khi co giãn.
 */
export const RES = 2

export const FONT = '"Nunito", "Segoe UI", sans-serif'

export interface Point {
  x: number
  y: number
}

export interface SceneLayout {
  /**
   * Vùng mèo được đi lại (vị trí chân mèo).
   * Dải dưới cùng (y > 600) để trống vì thanh hành động nằm đè lên đó.
   */
  floor: { left: number; right: number; top: number; bottom: number }
  spots: { bed: Point; bowl: Point; yarnStart: Point; spawn: Point }
}

export const LAYOUTS: Record<Location, SceneLayout> = {
  home: {
    floor: { left: 150, right: 1150, top: 515, bottom: 595 },
    spots: {
      bed: { x: 250, y: 562 },
      bowl: { x: 1050, y: 585 },
      yarnStart: { x: 780, y: 575 },
      spawn: { x: 640, y: 570 },
    },
  },
  garden: {
    floor: { left: 140, right: 1180, top: 430, bottom: 600 },
    spots: {
      bed: { x: 1110, y: 480 },
      bowl: { x: 1100, y: 590 },
      yarnStart: { x: 300, y: 590 },
      spawn: { x: 150, y: 470 },
    },
  },
  kitchen: {
    floor: { left: 150, right: 1150, top: 515, bottom: 595 },
    spots: {
      bed: { x: 200, y: 565 },
      bowl: { x: 1120, y: 590 },
      yarnStart: { x: 700, y: 585 },
      spawn: { x: 640, y: 560 },
    },
  },
}

export const SCENE_KEY: Record<Location, string> = { home: 'Home', garden: 'Garden', kitchen: 'Kitchen' }
