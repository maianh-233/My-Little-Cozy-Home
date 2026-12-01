/** Chỉ số của mèo, mỗi chỉ số nằm trong khoảng 0..100. */
export interface CatStats {
  /** No bụng: càng cao càng no. */
  fullness: number
  /** Tâm trạng vui vẻ. */
  mood: number
  /** Năng lượng: giảm khi thức, hồi lại khi ngủ. */
  energy: number
}

export interface CatProfile {
  name: string
  stats: CatStats
  /** Điểm thân thiết tích lũy, không bao giờ giảm. */
  bondPoints: number
}

export interface PlayerStats {
  pets: number
  meals: number
  plays: number
  talks: number
}

export type Language = 'vi'

export interface GameSettings {
  language: Language
  soundOn: boolean
}

/** Toàn bộ dữ liệu được lưu xuống IndexedDB. */
export interface SaveData {
  version: 1
  createdAt: number
  lastPlayedAt: number
  cat: CatProfile
  stats: PlayerStats
  settings: GameSettings
}

/** Hoạt động hiện tại của mèo, do Phaser cập nhật để React hiển thị. */
export type CatActivity =
  | 'idle'
  | 'walking'
  | 'sitting'
  | 'sleeping'
  | 'eating'
  | 'playing'
  | 'petted'
  | 'talking'

/** Lệnh từ giao diện React gửi vào thế giới game. */
export type CatCommand = 'feed' | 'play' | 'pet' | 'talk'
