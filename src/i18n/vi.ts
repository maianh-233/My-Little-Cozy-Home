/** Chuỗi giao diện tiếng Việt. Thêm ngôn ngữ mới bằng một file cùng dạng. */
export const vi = {
  title: 'My Little Cozy Home',
  subtitle: 'A Little World Full of Love ♡',
  tagline: 'No rush, no pressure. Just enjoy your little world.',
  loading: 'Đang mở cửa ngôi nhà nhỏ…',
  newGame: 'Bắt đầu',
  continueGame: 'Tiếp tục',
  newGameConfirm: 'Bắt đầu lại sẽ thay thế ngôi nhà hiện tại. Bạn chắc chứ?',
  namePrompt: 'Đặt tên cho bé mèo của bạn',
  namePlaceholder: 'Mochi',
  nameConfirm: 'Về nhà thôi ♡',
  back: 'Quay lại',
  continueAs: (name: string) => `Về với ${name}`,

  stats: {
    fullness: 'No bụng',
    mood: 'Vui vẻ',
    energy: 'Năng lượng',
    bond: 'Thân thiết',
    level: (n: number) => `Cấp ${n}`,
  },

  actions: {
    feed: 'Cho ăn',
    play: 'Chơi len',
    pet: 'Vuốt ve',
    talk: 'Trò chuyện',
  },

  activity: {
    idle: (n: string) => `${n} đang thư giãn`,
    walking: (n: string) => `${n} đang đi dạo`,
    sitting: (n: string) => `${n} đang ngồi ngắm cảnh`,
    sleeping: (n: string) => `${n} đang ngủ ngon 💤`,
    eating: (n: string) => `${n} đang ăn ngon lành`,
    playing: (n: string) => `${n} đang chơi cuộn len`,
    petted: (n: string) => `${n} thích được vuốt ve lắm`,
    talking: (n: string) => `${n} đang trò chuyện với bạn`,
  },

  hints: {
    pet: 'Bấm vào bé mèo hoặc rê chuột qua lại để vuốt ve',
    yarn: 'Kéo và thả cuộn len để ném cho mèo',
  },

  menu: {
    home: 'Màn hình chính',
    saved: 'Đã lưu ♡',
    house: 'Nhà',
    garden: 'Vườn',
    shop: 'Cửa hàng',
    bag: 'Túi đồ',
    wardrobe: 'Tủ đồ',
    decor: 'Trang trí',
  },

  coins: 'Xu hoa',
  close: 'Đóng',
  owned: 'Đã có',
  using: 'Đang dùng',
  use: 'Dùng',
  buy: 'Mua',
  sell: 'Bán',
  sellAll: 'Bán hết',
  place: 'Đặt',
  empty: 'Chưa có gì ở đây cả ♡',

  shop: {
    title: 'Cửa hàng nhỏ',
    tabs: {
      seed: 'Hạt giống',
      furniture: 'Nội thất',
      surface: 'Tường & Sàn',
      garden: 'Đồ vườn',
      outfit: 'Trang phục',
      sell: 'Bán nông sản',
    },
    sellHint: 'Bán hoa và rau củ bạn trồng để có thêm xu hoa 🌼',
  },

  bag: {
    title: 'Túi đồ',
    tabs: {
      seed: 'Hạt giống',
      crop: 'Nông sản',
      furniture: 'Nội thất',
      garden: 'Đồ vườn',
      collection: 'Bộ sưu tập',
    },
    collectionHint: (n: number, total: number) => `Đã sưu tập ${n}/${total} loại cây`,
    unknown: '???',
  },

  wardrobe: {
    title: 'Tủ đồ của mèo',
    hat: 'Trên đầu',
    neck: 'Ở cổ',
    none: 'Không đeo',
    buyMore: 'Mua thêm ở cửa hàng',
  },

  seeds: {
    title: 'Chọn hạt để gieo',
    none: 'Bạn chưa có hạt giống nào.',
    goShop: 'Ghé cửa hàng',
  },

  decor: {
    title: 'Trang trí',
    done: 'Xong',
    flip: 'Lật',
    store: 'Cất vào túi',
    hint: 'Kéo đồ vật để di chuyển, bấm để chọn',
    yourItems: 'Đồ của bạn',
    wallpaper: 'Giấy dán tường',
    floor: 'Sàn nhà',
    noItems: 'Hết đồ trong túi rồi. Ghé cửa hàng nhé!',
  },

  garden: {
    growing: (s: number) => (s >= 60 ? `Còn ${Math.ceil(s / 60)} phút ⏳` : `Còn ${s} giây ⏳`),
    needsWater: 'Tưới nước cho cây nhé 💧',
    toHouse: 'Vào nhà',
  },

  toast: {
    notEnoughCoins: 'Chưa đủ xu hoa rồi 🌼',
    alreadyOwned: 'Bạn đã có món này rồi ♡',
    notInInventory: 'Trong túi không còn món này',
    bought: (name: string) => `Đã mua ${name} ♡`,
    sold: (coins: number) => `+${coins} xu hoa 🌼`,
    harvested: (qty: number, name: string) => `Thu hoạch ${qty} ${name}! 🧺`,
    planted: (name: string) => `Đã gieo ${name} 🌱`,
    newDiscovery: (name: string) => `Sưu tập mới: ${name} ✨`,
    levelUp: (cat: string, level: number, coins: number) =>
      `${cat} thân với bạn hơn rồi! Cấp ${level} 💗 +${coins} xu hoa`,
  },
} as const

export type Strings = typeof vi
