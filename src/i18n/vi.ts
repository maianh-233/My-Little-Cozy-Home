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
    walking: (n: string) => `${n} đang dạo quanh nhà`,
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
  },
} as const

export type Strings = typeof vi
