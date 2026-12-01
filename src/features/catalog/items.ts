/**
 * Danh mục mọi vật phẩm trong game.
 * Hình vẽ của từng món nằm ở src/game/art/itemArt.ts, dùng cùng id.
 */
import { festivalAt, type FestivalId } from '../seasons/seasons'

export type Category =
  | 'seed'
  | 'crop'
  | 'ingredient'
  | 'fish'
  | 'dish'
  | 'furniture'
  | 'garden'
  | 'wallpaper'
  | 'floor'
  | 'hat'
  | 'neck'

/** Cách gắn đồ vào cảnh: đặt trên sàn, treo tường, hay trải sàn (thảm). */
export type Mount = 'floor' | 'wall' | 'rug'

interface BaseItem {
  id: string
  name: string
  category: Category
  /** Giá mua ở cửa hàng (xu hoa). 0 = không bán. */
  price: number
}

export interface CropItem extends BaseItem {
  category: 'crop'
  sell: number
  /** Số giây cần cho từng giai đoạn (sau khi tưới): gieo→mầm, mầm→lớn, lớn→chín. */
  stageSeconds: [number, number, number]
  yield: number
  kind: 'flower' | 'veggie' | 'fruit'
  color: string
}

export interface SeedItem extends BaseItem {
  category: 'seed'
  crop: string
}

export interface PlaceableItem extends BaseItem {
  category: 'furniture' | 'garden'
  mount: Mount
  /** Kích thước hình (đơn vị thế giới game), dùng để giới hạn vị trí đặt. */
  w: number
  h: number
}

export interface UniqueItem extends BaseItem {
  category: 'wallpaper' | 'floor' | 'hat' | 'neck'
  /** Đồ theo mùa lễ: chỉ bán trong mùa đó (năm nào cũng quay lại), mua rồi thì giữ mãi. */
  season?: FestivalId
}

/** Nguyên liệu mua ở cửa hàng, cá câu được, món ăn nấu được. */
export interface GoodsItem extends BaseItem {
  category: 'ingredient' | 'fish' | 'dish'
  /** Giá bán lại. 0 = không bán được. */
  sell: number
  /** Món mèo ăn được (cho ăn trực tiếp từ túi đồ). */
  treat?: { fullness: number; mood: number; bond: number }
  /** Độ hiếm (cá): càng nhỏ càng hiếm. */
  weight?: number
}

export type ItemDef = CropItem | SeedItem | PlaceableItem | UniqueItem | GoodsItem

const crop = (
  id: string,
  name: string,
  sell: number,
  stageSeconds: [number, number, number],
  kind: CropItem['kind'],
  color: string,
  yieldCount = 2,
): CropItem => ({ id, name, category: 'crop', price: 0, sell, stageSeconds, yield: yieldCount, kind, color })

const seed = (cropId: string, name: string, price: number): SeedItem => ({
  id: `seed_${cropId}`,
  name,
  category: 'seed',
  price,
  crop: cropId,
})

const place = (
  id: string,
  name: string,
  category: PlaceableItem['category'],
  mount: Mount,
  price: number,
  w: number,
  h: number,
): PlaceableItem => ({ id, name, category, mount, price, w, h })

const unique = (id: string, name: string, category: UniqueItem['category'], price: number, season?: FestivalId): UniqueItem => ({
  id,
  name,
  category,
  price,
  ...(season ? { season } : {}),
})

const goods = (
  id: string,
  name: string,
  category: GoodsItem['category'],
  price: number,
  sell: number,
  extra: Partial<Pick<GoodsItem, 'treat' | 'weight'>> = {},
): GoodsItem => ({ id, name, category, price, sell, ...extra })

const treat = (fullness: number, mood: number, bond: number) => ({ treat: { fullness, mood, bond } })

const LIST: ItemDef[] = [
  // Cây trồng
  crop('tulip', 'Hoa tulip', 14, [30, 45, 60], 'flower', '#f48fb1'),
  crop('daisy', 'Hoa cúc trắng', 18, [40, 60, 80], 'flower', '#ffffff'),
  crop('sunflower', 'Hoa hướng dương', 30, [60, 90, 120], 'flower', '#fcd34d'),
  crop('carrot', 'Cà rốt', 12, [30, 40, 50], 'veggie', '#f59e5b'),
  crop('tomato', 'Cà chua bi', 24, [45, 70, 90], 'veggie', '#f27474'),
  crop('strawberry', 'Dâu tây', 40, [70, 100, 140], 'fruit', '#f06b85', 3),

  seed('tulip', 'Hạt tulip', 6),
  seed('daisy', 'Hạt cúc trắng', 8),
  seed('sunflower', 'Hạt hướng dương', 12),
  seed('carrot', 'Hạt cà rốt', 5),
  seed('tomato', 'Hạt cà chua', 10),
  seed('strawberry', 'Hạt dâu tây', 15),

  // Nguyên liệu (mua ở cửa hàng)
  goods('flour', 'Bột mì', 'ingredient', 4, 0),
  goods('sugar', 'Đường', 'ingredient', 3, 0),
  goods('milk', 'Sữa tươi', 'ingredient', 5, 0),
  goods('egg', 'Trứng gà', 'ingredient', 4, 0),
  goods('butter', 'Bơ', 'ingredient', 6, 0),
  goods('tea_leaf', 'Lá trà', 'ingredient', 5, 0),

  // Cá (câu được)
  goods('fish_minnow', 'Cá bống nhỏ', 'fish', 0, 8, { weight: 50 }),
  goods('fish_carp', 'Cá chép hồng', 'fish', 0, 16, { weight: 30 }),
  goods('fish_salmon', 'Cá hồi', 'fish', 0, 28, { weight: 15 }),
  goods('fish_golden', 'Cá vàng may mắn', 'fish', 0, 80, { weight: 5 }),

  // Món ăn (nấu trong bếp)
  goods('dish_cookie', 'Bánh quy bơ', 'dish', 0, 30),
  goods('dish_carrot_cake', 'Bánh cà rốt', 'dish', 0, 70),
  goods('dish_strawberry_cake', 'Bánh kem dâu', 'dish', 0, 150),
  goods('dish_flower_tea', 'Trà hoa tulip', 'dish', 0, 45),
  goods('dish_daisy_milk_tea', 'Trà sữa hoa cúc', 'dish', 0, 60),
  goods('dish_sunflower_cookie', 'Bánh quy hướng dương', 'dish', 0, 90),
  goods('dish_tomato_soup', 'Súp cà chua', 'dish', 0, 75),
  goods('dish_pudding', 'Bánh flan', 'dish', 0, 40),
  goods('dish_fish_treat', 'Bánh cá cho mèo', 'dish', 0, 20, treat(35, 15, 6)),
  goods('dish_salmon_bowl', 'Cơm cá hồi cho mèo', 'dish', 0, 50, treat(60, 25, 12)),
  goods('dish_milk_pudding', 'Pudding sữa cho mèo', 'dish', 0, 25, treat(25, 25, 8)),

  // Bình hoa cắm (làm ở hoạt động Cắm hoa, đặt được trong nhà)
  place('bouquet_pink', 'Bình hoa hồng phấn', 'furniture', 'floor', 0, 90, 130),
  place('bouquet_mint', 'Bình hoa bạc hà', 'furniture', 'floor', 0, 90, 130),
  place('bouquet_lavender', 'Bình hoa oải hương', 'furniture', 'floor', 0, 90, 130),

  // Nội thất trong nhà
  place('sofa_mint', 'Sofa bạc hà', 'furniture', 'floor', 220, 380, 150),
  place('plant_monstera', 'Cây lá lớn', 'furniture', 'floor', 90, 200, 230),
  place('rug_lavender', 'Thảm oải hương', 'furniture', 'rug', 120, 700, 200),
  place('shelf_books', 'Kệ sách treo', 'furniture', 'wall', 100, 240, 110),
  place('painting_flower', 'Tranh hoa hồng', 'furniture', 'wall', 80, 160, 180),
  place('armchair_pink', 'Ghế bành hồng', 'furniture', 'floor', 160, 170, 160),
  place('lamp_floor', 'Đèn cây', 'furniture', 'floor', 90, 90, 250),
  place('table_tea', 'Bàn trà nhỏ', 'furniture', 'floor', 130, 170, 130),
  place('bookshelf_tall', 'Tủ sách', 'furniture', 'floor', 180, 160, 250),
  place('plant_small', 'Chậu cây nhỏ', 'furniture', 'floor', 40, 80, 110),
  place('rug_heart', 'Thảm trái tim', 'furniture', 'rug', 110, 300, 170),
  place('clock_wall', 'Đồng hồ mèo', 'furniture', 'wall', 70, 110, 140),
  place('painting_cat', 'Tranh mèo', 'furniture', 'wall', 90, 150, 130),
  place('cushion_stack', 'Chồng gối', 'furniture', 'floor', 60, 130, 90),
  place('cat_tower', 'Trụ cào mèo', 'furniture', 'floor', 200, 150, 270),

  // Đồ trang trí vườn
  place('fence_white', 'Hàng rào trắng', 'garden', 'floor', 30, 160, 90),
  place('lamp_garden', 'Đèn vườn', 'garden', 'floor', 70, 60, 170),
  place('bench_wood', 'Ghế gỗ', 'garden', 'floor', 120, 220, 120),
  place('birdbath', 'Bể nước cho chim', 'garden', 'floor', 110, 120, 140),
  place('flowerpot_big', 'Chậu hoa lớn', 'garden', 'floor', 50, 100, 110),
  place('mushroom_lamp', 'Đèn nấm', 'garden', 'floor', 80, 90, 100),

  // Giấy dán tường và sàn
  unique('wall_hearts', 'Trái tim hồng', 'wallpaper', 0),
  unique('wall_mint_stripes', 'Sọc bạc hà', 'wallpaper', 120),
  unique('wall_lavender_stars', 'Sao oải hương', 'wallpaper', 140),
  unique('wall_cream_dots', 'Chấm bi kem', 'wallpaper', 100),
  unique('wall_peach_flowers', 'Hoa đào', 'wallpaper', 160),
  unique('floor_wood', 'Sàn gỗ ấm', 'floor', 0),
  unique('floor_checker', 'Caro hồng kem', 'floor', 130),
  unique('floor_mint_tiles', 'Gạch bạc hà', 'floor', 120),
  unique('floor_lavender_carpet', 'Thảm tím mềm', 'floor', 150),

  // Trang phục mèo
  unique('hat_bow', 'Nơ hồng', 'hat', 80),
  unique('hat_flower_crown', 'Vòng hoa', 'hat', 140),
  unique('hat_beret', 'Mũ nồi', 'hat', 120),
  unique('hat_strawberry', 'Mũ dâu tây', 'hat', 160),
  unique('hat_straw', 'Mũ cói', 'hat', 130),
  unique('hat_santa', 'Mũ Noel', 'hat', 120, 'christmas'),
  unique('hat_mai', 'Vòng hoa mai', 'hat', 140, 'tet'),
  unique('hat_bunny', 'Tai thỏ ngọc', 'hat', 150, 'midautumn'),
  unique('neck_bowtie', 'Nơ cổ', 'neck', 70),
  unique('neck_scarf', 'Khăn quàng', 'neck', 110),
  unique('neck_bell', 'Vòng chuông', 'neck', 90),
  // Đồ độc quyền: không bán, nhận được khi thân thiết với mèo (xem features/cat/bondRewards.ts).
  unique('neck_heart', 'Vòng tim', 'neck', 0),
  unique('hat_star', 'Kẹp sao', 'hat', 0),
  unique('hat_crown', 'Vương miện', 'hat', 0),
]

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(LIST.map((i) => [i.id, i]))
export const ITEM_LIST: readonly ItemDef[] = LIST

export function getItem(id: string): ItemDef | undefined {
  return ITEMS[id]
}

export const isCrop = (i: ItemDef | undefined): i is CropItem => i?.category === 'crop'
export const isSeed = (i: ItemDef | undefined): i is SeedItem => i?.category === 'seed'
export const isPlaceable = (i: ItemDef | undefined): i is PlaceableItem =>
  i?.category === 'furniture' || i?.category === 'garden'
export const isGoods = (i: ItemDef | undefined): i is GoodsItem =>
  i?.category === 'ingredient' || i?.category === 'fish' || i?.category === 'dish'
/** Giá bán lại của một món (0 nếu không bán được). */
export const sellPrice = (i: ItemDef | undefined): number => (isCrop(i) || isGoods(i) ? i.sell : 0)
export const isUnique = (i: ItemDef | undefined): i is UniqueItem =>
  i?.category === 'wallpaper' || i?.category === 'floor' || i?.category === 'hat' || i?.category === 'neck'

export const itemsOf = (category: Category) => LIST.filter((i) => i.category === category)

/** Đang bán ở cửa hàng: có giá, và nếu là đồ theo mùa thì phải đang đúng mùa lễ. */
export function isOnSale(item: ItemDef | undefined, now: Date = new Date()): boolean {
  if (!item || item.price <= 0) return false
  return !('season' in item) || !item.season || festivalAt(now) === item.season
}

export const DEFAULT_WALLPAPER = 'wall_hearts'
export const DEFAULT_FLOOR = 'floor_wood'
