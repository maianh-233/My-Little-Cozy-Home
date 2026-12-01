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
    petTouch: 'Chạm vào bé mèo hoặc vuốt qua lại để vuốt ve',
  },

  menu: {
    home: 'Màn hình chính',
    saved: 'Đã lưu ♡',
    house: 'Nhà',
    garden: 'Vườn',
    kitchen: 'Bếp',
    games: 'Hoạt động',
    album: 'Kỷ niệm',
    settings: 'Cài đặt',
    photo: 'Chụp ảnh',
    shop: 'Cửa hàng',
    bag: 'Túi đồ',
    wardrobe: 'Tủ đồ',
    decor: 'Trang trí',
    more: 'Thêm',
    rotate: 'Xoay ngang điện thoại để ngắm nhà rõ hơn nhé ♡',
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
      ingredient: 'Nguyên liệu',
      furniture: 'Nội thất',
      surface: 'Tường & Sàn',
      garden: 'Đồ vườn',
      outfit: 'Trang phục',
      sell: 'Bán đồ',
    },
    sellHint: 'Bán hoa, rau củ, cá và bánh bạn làm để có thêm xu hoa 🌼',
  },

  bag: {
    title: 'Túi đồ',
    tabs: {
      seed: 'Hạt giống',
      crop: 'Nông sản',
      ingredient: 'Nguyên liệu',
      fish: 'Cá',
      dish: 'Món ăn',
      furniture: 'Nội thất',
      garden: 'Đồ vườn',
      collection: 'Bộ sưu tập',
    },
    giveTreat: 'Đút mèo 💗',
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

  weather: {
    sunny: 'Nắng đẹp',
    clearNight: 'Trời quang',
    breeze: 'Gió hoa',
    cloudy: 'Nhiều mây',
    rain: 'Mưa nhẹ',
    rainHint: 'Trời mưa tự tưới vườn đó ☔',
  },

  kitchen: {
    title: 'Bếp nhỏ',
    recipes: 'Công thức',
    cook: 'Nấu',
    need: 'Cần',
    locked: 'Chưa mở khóa',
    unlock: {
      start: '',
      bond: (lv: number) => `Mở khi thân thiết cấp ${lv}`,
      discover: (crop: string) => `Mở khi thu hoạch ${crop}`,
      fish: (fish: string) => `Mở khi câu được ${fish}`,
    },
    cooked: (n: number) => `Đã nấu ${n} lần`,
    forCat: 'Món cho mèo 🐾',
    missing: 'Còn thiếu nguyên liệu',
    buyMissing: 'Mua nguyên liệu',
    stir: 'Bấm liên tục để khuấy bột!',
    stirCount: (n: number, total: number) => `${n}/${total}`,
    oven: 'Bấm "Lấy bánh" khi kim nằm trong vùng hồng!',
    takeOut: 'Lấy bánh ra 🧤',
    perfect: 'Hoàn hảo! Được thêm một phần ✨',
    good: 'Ngon lành rồi ♡',
    done: (qty: number, name: string) => `Bạn làm được ${qty} ${name}!`,
    again: 'Nấu tiếp',
    back: 'Về danh sách',
  },

  games: {
    title: 'Hoạt động nhỏ',
    fishing: { name: 'Câu cá', desc: 'Thả câu bên hồ, chờ cá cắn câu' },
    yarn: { name: 'Bắt len', desc: 'Hứng những cuộn len rơi xuống' },
    flowers: { name: 'Cắm hoa', desc: 'Cắm hoa từ vườn thành bình xinh' },
    baking: { name: 'Làm bánh', desc: 'Vào bếp nấu món ngon' },
    butterflies: { name: 'Ngắm bướm', desc: 'Ra vườn bấm vào bướm để ngắm' },
    photo: { name: 'Chụp ảnh', desc: 'Lưu lại khoảnh khắc đáng yêu' },
    play: 'Chơi',
    go: 'Đi thôi',
    best: (n: number) => `Kỷ lục: ${n}`,
  },

  fishing: {
    title: 'Câu cá bên hồ',
    cast: 'Thả câu 🎣',
    waiting: 'Chờ cá cắn câu…',
    bite: 'Cá cắn câu! Kéo lên!',
    pull: 'Kéo! ❗',
    caught: (name: string) => `Câu được ${name}! 🐟`,
    missed: 'Cá chạy mất rồi~ Thử lại nhé!',
    tooEarly: 'Hơi sớm rồi, cá chưa cắn câu~',
  },

  yarn: {
    title: 'Bắt len',
    start: 'Bắt đầu',
    hint: 'Di chuột, kéo ngón tay hoặc dùng phím ← → để hứng len',
    score: (n: number) => `Đã bắt: ${n} 🧶`,
    time: (s: number) => `⏱ ${s}s`,
    result: (n: number, coins: number) => `Bắt được ${n} cuộn len! +${coins} xu hoa`,
    newBest: 'Kỷ lục mới! 🏆',
    again: 'Chơi lại',
  },

  flowers: {
    title: 'Cắm hoa',
    pickVase: 'Chọn bình',
    pickFlowers: 'Chọn 3 bông hoa từ túi đồ',
    vase: { pink: 'Bình hồng', mint: 'Bình bạc hà', lavender: 'Bình oải hương' },
    noFlowers: 'Bạn cần hoa từ vườn (tulip, cúc, hướng dương).',
    finish: 'Cắm xong 💐',
    reset: 'Làm lại',
    done: (name: string) => `Đã làm ${name}! Đặt trong nhà ở mục Trang trí nhé.`,
  },

  photo: {
    hint: 'Chế độ chụp ảnh: giao diện đã ẩn đi',
    shoot: 'Chụp',
    cancel: 'Thoát',
    saved: 'Đã lưu ảnh vào Sổ kỷ niệm 📸',
    failed: 'Chụp không được rồi, thử lại nhé',
  },

  album: {
    title: 'Sổ kỷ niệm',
    tabs: { photos: 'Ảnh', moments: 'Khoảnh khắc', notebook: 'Sổ tay' },
    noPhotos: 'Chưa có ảnh nào. Bấm 📷 để chụp khoảnh khắc đầu tiên nhé!',
    note: 'Ghi chú',
    notePlaceholder: 'Hôm nay thật vui…',
    stickers: 'Nhãn dán',
    stickerHint: 'Bấm nhãn để thêm, kéo để di chuyển, bấm đúp để bỏ',
    download: 'Tải ảnh',
    delete: 'Xóa ảnh',
    deleteConfirm: 'Xóa ảnh này khỏi sổ kỷ niệm?',
    back: 'Quay lại',
    recipes: 'Công thức đã nấu',
    fish: 'Cá đã câu',
    butterflies: 'Bướm đã ngắm',
    crops: 'Cây đã trồng',
    milestones: {
      'first-day': 'Ngày đầu tiên về nhà ♡',
      'first-harvest': 'Lần thu hoạch đầu tiên 🧺',
      'first-dish': 'Món ăn đầu tiên tự tay nấu 🍪',
      'first-fish': 'Con cá đầu tiên câu được 🎣',
      'first-photo': 'Tấm ảnh đầu tiên 📸',
      'first-bouquet': 'Bình hoa đầu tiên 💐',
      'golden-fish': 'Câu được cá vàng may mắn! ✨',
      'all-crops': 'Đã trồng đủ mọi loại cây 🌻',
      bond: (lv: number) => `Thân thiết cấp ${lv} 💗`,
    },
  },

  coat: {
    label: 'Màu lông',
    pick: 'Chọn màu lông',
    names: { ginger: 'Mèo cam', cream: 'Kem sữa', tabby: 'Mướp xám', choco: 'Sô-cô-la', smoky: 'Xám khói' },
  },

  seasons: {
    badge: 'Mùa lễ',
    festival: { christmas: 'Giáng sinh', tet: 'Tết Nguyên Đán', midautumn: 'Tết Trung thu' },
    arrived: (name: string) => `Mùa ${name} đến rồi! Cửa hàng có đồ mới nè ✨`,
    phase: { dawn: 'Bình minh', day: 'Ban ngày', dusk: 'Hoàng hôn', night: 'Ban đêm' },
  },

  places: {
    home: { icon: '🏡', name: 'Ngôi nhà nhỏ', sub: 'Ấm áp và thơm mùi bánh' },
    garden: { icon: '🌷', name: 'Khu vườn', sub: 'Gió nhẹ, hoa nở, bướm bay' },
    kitchen: { icon: '🍰', name: 'Căn bếp', sub: 'Cùng làm gì đó ngon ngon nào' },
  },

  tour: {
    next: 'Tiếp',
    back: 'Quay lại',
    skip: 'Bỏ qua',
    done: 'Bắt đầu thôi ♡',
    step: (i: number, n: number) => `${i}/${n}`,
    steps: [
      {
        icon: '🐱',
        title: () => 'Chào mừng về nhà!',
        text: (name: string) => `Đây là ${name}, bé mèo của bạn. Ở đây không có nhiệm vụ hay áp lực gì cả — cứ thong thả nhé.`,
      },
      {
        icon: '🐟',
        title: () => 'Chăm sóc bé mèo',
        text: (name: string) =>
          `Thanh dưới cùng giúp bạn cho ăn, chơi len, vuốt ve và trò chuyện với ${name}. Bạn cũng có thể bấm thẳng vào bé mèo hoặc ném cuộn len.`,
      },
      {
        icon: '🌷',
        title: () => 'Nhà · Vườn · Bếp',
        text: () => 'Các nút ở góc trên bên phải đưa bạn ra vườn trồng hoa, hoặc vào bếp làm bánh.',
      },
      {
        icon: '🌼',
        title: () => 'Xu hoa & mua sắm',
        text: () => 'Thu hoạch, bán đồ và chơi mini-game để có xu hoa. Dùng xu để mua hạt giống, nội thất và trang phục ở Cửa hàng.',
      },
      {
        icon: '💾',
        title: () => 'Game tự động lưu',
        text: () => 'Mọi thứ được lưu ngay trên trình duyệt này. Khi bạn quay lại, bé mèo vẫn đang chờ ♡',
      },
    ],
    moreHint: 'Trên màn hình nhỏ, các chức năng nằm trong nút ☰ Thêm.',
  },

  backup: {
    export: 'Sao lưu ra file',
    import: 'Khôi phục từ file',
    importShort: 'Mở file sao lưu',
    exported: 'Đã tải file sao lưu ♡',
    exportFailed: 'Chưa tạo được file sao lưu, thử lại nhé',
    confirm: (name: string, photos: number) =>
      `Thay ngôi nhà hiện tại bằng nhà của ${name} trong file${photos ? ` (kèm ${photos} ảnh)` : ''}? Nhà hiện tại sẽ bị thay thế.`,
    confirmYes: 'Khôi phục',
    cancel: 'Thôi',
    restored: (name: string) => `Đã khôi phục nhà của ${name} ♡`,
    failed: 'Chưa lưu được vào máy, thử lại nhé',
    errors: {
      'too-big': 'File quá lớn, có lẽ không phải file sao lưu.',
      'not-json': 'File này không đọc được. Hãy chọn file .json đã sao lưu từ game.',
      'not-backup': 'File này không phải bản sao lưu của My Little Cozy Home.',
    },
    hint: 'File sao lưu gồm bé mèo, đồ đạc, khu vườn và ảnh trong album. Dùng để chuyển sang máy khác.',
  },

  settings: {
    title: 'Cài đặt',
    tour: 'Xem lại hướng dẫn',
    sound: 'Âm thanh',
    music: 'Nhạc nền',
    sfx: 'Hiệu ứng',
    on: 'Bật',
    off: 'Tắt',
    exit: 'Về màn hình chính',
    about: 'My Little Cozy Home · không vội, không áp lực ♡',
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
    newButterfly: (name: string) => `Lần đầu ngắm ${name} 🦋`,
    levelUp: (cat: string, level: number, coins: number) =>
      `${cat} thân với bạn hơn rồi! Cấp ${level} 💗 +${coins} xu hoa`,
  },
} as const

export type Strings = typeof vi
