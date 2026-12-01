/** Chỉ số của mèo, mỗi chỉ số nằm trong khoảng 0..100. */
export interface CatStats {
  /** No bụng: càng cao càng no. */
  fullness: number
  /** Tâm trạng vui vẻ. */
  mood: number
  /** Năng lượng: giảm khi thức, hồi lại khi ngủ. */
  energy: number
}

/** Màu lông mèo, chọn khi đặt tên (đổi lại được ở Tủ đồ). */
export type CoatId = 'ginger' | 'cream' | 'tabby' | 'choco' | 'smoky'

export interface CatProfile {
  name: string
  coat: CoatId
  stats: CatStats
  /** Điểm thân thiết tích lũy, không bao giờ giảm. */
  bondPoints: number
  /** Ngày (YYYY-MM-DD) mèo đã tặng quà mỗi ngày gần nhất. */
  giftDay?: string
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
  /** 0..1 */
  musicVolume: number
  /** 0..1 */
  sfxVolume: number
}

export type Location = 'home' | 'garden' | 'kitchen'

/** Một nhãn dán trên ảnh. Tọa độ theo phần trăm khung ảnh. */
export interface Sticker {
  id: string
  emoji: string
  x: number
  y: number
}

/** Thông tin ảnh trong sổ kỷ niệm. Ảnh thật lưu riêng (xem photoStore). */
export interface PhotoMeta {
  id: string
  createdAt: number
  location: Location
  note: string
  stickers: Sticker[]
}

export interface Milestone {
  id: string
  at: number
}

/** Nhật ký và bộ sưu tập. */
export interface Journal {
  /** Số lần đã nấu mỗi món. */
  cooked: Record<string, number>
  /** Số cá đã câu mỗi loại. */
  fish: Record<string, number>
  /** Các loài bướm đã ngắm. */
  butterflies: string[]
  milestones: Milestone[]
  bestScores: Record<string, number>
}

/** Một món đồ đã được đặt trong nhà hoặc ngoài vườn. */
export interface PlacedItem {
  uid: string
  itemId: string
  /** Điểm neo: đáy-giữa với đồ đặt sàn, tâm với đồ treo tường và thảm. */
  x: number
  y: number
  flip: boolean
}

/** Một ô đất trong vườn. */
export interface Plot {
  cropId: string | null
  /** 0 = vừa gieo, 1 = nảy mầm, 2 = đang lớn, 3 = thu hoạch được. */
  stage: number
  watered: boolean
  /** Thời điểm (ms) bắt đầu đếm cho giai đoạn hiện tại, tính từ lúc tưới. */
  stageStartedAt: number
}

export interface Outfit {
  hat: string | null
  neck: string | null
}

/** Toàn bộ dữ liệu được lưu xuống IndexedDB. */
export interface SaveData {
  version: 3
  createdAt: number
  lastPlayedAt: number
  cat: CatProfile
  stats: PlayerStats
  settings: GameSettings
  /** Xu hoa 🌼 */
  coins: number
  /** Đồ dùng được nhiều cái: hạt giống, nông sản, nội thất chưa đặt. */
  inventory: Record<string, number>
  /** Đồ chỉ cần sở hữu một lần: giấy dán tường, sàn, trang phục. */
  owned: string[]
  home: { wallpaper: string; floor: string; placed: PlacedItem[] }
  garden: { plots: Plot[]; placed: PlacedItem[] }
  outfit: Outfit
  /** Các loại cây đã từng thu hoạch (bộ sưu tập). */
  discovered: string[]
  kitchen: { placed: PlacedItem[] }
  journal: Journal
  photos: PhotoMeta[]
}

/** Hoạt động hiện tại của mèo, do Phaser cập nhật để React hiển thị. */
export type CatActivity =
  | 'idle'
  | 'trick'
  | 'walking'
  | 'sitting'
  | 'sleeping'
  | 'eating'
  | 'playing'
  | 'petted'
  | 'talking'

/** Lệnh từ giao diện React gửi vào thế giới game. */
export type CatCommand = 'feed' | 'play' | 'pet' | 'talk' | 'treat' | 'trick'
