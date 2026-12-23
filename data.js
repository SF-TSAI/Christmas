// 遊戲資料設定：場景、熱區、道具、回憶照片與謎題（第二版）
// 若要換成你們的真實回憶動圖，只要把檔案放進 assets/memories/ 資料夾（memory_01.gif ~ memory_05.gif）
// 若要放入隱藏影片，請將影片放進 assets/videos/ 資料夾（video_01.mp4、video_02.mp4）

const MEMORIES = [
  {
    id: "memory_01",
    file: "assets/memories/memory_01.gif",
    emoji: "❄️",
    date: "回憶碎片 #1",
    title: "暖呼呼的冬季約會",
    text: "外面冷颼颼的，但只要跟妳窩在一起，就像開了 25°C 的暖氣一樣超級溫暖！",
    clueSymbol: "★",
    clueDigit: "0",
    clueDesc: "冷氣遙控器暖氣密碼"
  },
  {
    id: "memory_02",
    file: "assets/memories/memory_02.gif",
    emoji: "🍗",
    date: "回憶碎片 #2",
    title: "五斗櫃裡的秘密紀念",
    text: "每次一起吃好料、逛街、看妳笑得這麼開心，就是我最想一直收藏的畫面。",
    clueSymbol: "♥",
    clueDigit: "8",
    clueDesc: "五斗櫃抽屜小驚喜"
  },
  {
    id: "memory_03",
    file: "assets/memories/memory_03.gif",
    emoji: "🛁",
    date: "回憶碎片 #3",
    title: "熱水霧氣裡的悄悄話",
    text: "洗完熱水澡後在鏡子上畫愛心～希望未來的每個冬天，都能這樣陪在妳身邊。",
    clueSymbol: "❄",
    clueDigit: "1",
    clueDesc: "浴室鏡面蒸汽暗號"
  },
  {
    id: "memory_04",
    file: "assets/memories/memory_04.gif",
    emoji: "💻",
    date: "回憶碎片 #4",
    title: "書桌前的我們 520",
    text: "不管是一起追劇、打遊戲還是各自忙碌，轉頭就能看到妳真的好幸福。",
    clueSymbol: "🔔",
    clueDigit: "7",
    clueDesc: "書桌筆電解鎖彩蛋"
  },
  {
    id: "memory_05",
    file: "assets/memories/memory_05.gif",
    emoji: "🎄",
    date: "2026.12.25",
    title: "聖誕快樂！最愛妳了",
    text: "0817 是屬於我們的秘密密碼，謝謝妳一直都在我身邊！",
    clueSymbol: "🎁",
    clueDigit: "0817",
    clueDesc: "最終聖誕驚喜"
  }
];

const FRIDGE_FOODS = [
  { id: "cola", name: "可樂", icon: "🥤", title: "愛甜食 ♥" },
  { id: "egg", name: "雞蛋", icon: "🥚", title: "生命的奇蹟！" },
  { id: "guava", name: "芭樂", icon: "🍐", title: "健康人生~" },
  { id: "chocolate", name: "巧克力", icon: "🍫", title: "愛甜食 ♥" },
  { id: "spinach", name: "菠菜", icon: "🥬", title: "健康人生~" }
];

const CHRISTMAS_GIFTS = [
  { id: "gift_cake", name: "酸甜可口的愛🍓", icon: "🍰", source: "照片01 右邊白色櫃子" },
  { id: "gift_sofa", name: "時尚又溫暖的愛🧥", icon: "🧥", source: "照片10 沙發" },
  { id: "gift_bloom", name: "拼湊完整的愛 🧩", icon: "🧩", source: "照片06 櫃子" }
];

const ITEMS = {
  battery: {
    id: "battery",
    name: "遙控器電池",
    icon: "🔋",
    desc: "從冰箱上的聖誕襪裡找到的全新電池，好像可以用在牆上的遙控器？"
  },
  cabinet_key: {
    id: "cabinet_key",
    name: "黃色小鴨鑰匙",
    icon: "🔑",
    desc: "藏在除濕機聖誕樹底下的可愛小鑰匙，可以打開五斗櫃的抽屜！"
  },
  laptop_note: {
    id: "laptop_note",
    name: "筆電密碼紙條",
    icon: "📝",
    desc: "上面寫著：『我們最常說的三個數字，前面加個 0 → 0520』"
  }
};

const SCENES = {
  "01_entrance": {
    id: "01_entrance",
    badge: "01",
    name: "玄關與流理台走道",
    image: "assets/scenes/01_entrance.jpg",
    nav: [
      { target: "10_living_room", label: "↑ 往客廳臥室", pos: "nav-top" },
      { target: "02_door", label: "→ 看向大門", pos: "nav-right" }
    ],
    hotspots: [
      {
        id: "fridge_stocking",
        label: "冰箱上的聖誕襪",
        x: 38, y: 52, w: 6, h: 8,
        action: "fridge_stocking"
      },
      {
        id: "pink_kettle",
        label: "粉色熱水瓶",
        x: 32, y: 45, w: 8, h: 8,
        action: "flavor",
        avatar: "🫖",
        text: "這是寶寶最常用的水壺~"
      },
      {
        id: "fridge_door",
        label: "打開冰箱",
        x: 24, y: 53, w: 14, h: 19,
        action: "open_fridge"
      },
      {
        id: "right_white_cabinet",
        label: "右邊白色櫃子",
        x: 66, y: 56, w: 17, h: 27,
        action: "open_cake_cabinet"
      },
      {
        id: "washing_machine",
        label: "滾筒洗衣機",
        x: 16, y: 63, w: 16, h: 16,
        action: "flavor",
        avatar: "🫧",
        text: "洗衣機今天安靜地休息中，裡面沒有藏東西喔。"
      },
      {
        id: "entrance_wreath",
        label: "聖誕花圈",
        x: 78, y: 40, w: 9, h: 9,
        action: "flavor",
        avatar: "🎀",
        text: "玄關牆上掛著聖誕花圈，很有過節的氣氛！"
      },
      {
        id: "chick_keychain",
        label: "小雞吊飾",
        x: 93, y: 72, w: 7, h: 11,
        action: "flavor",
        avatar: "🐥",
        text: "門把上掛著一隻圓滾滾的黃色小雞吊飾！看起來軟綿綿的好好捏～"
      }
    ]
  },

  "02_door": {
    id: "02_door",
    badge: "02",
    name: "大門與五斗櫃",
    image: "assets/scenes/02_door.jpg",
    nav: [
      { target: "01_entrance", label: "← 回到流理台", pos: "nav-left" },
      { target: "10_living_room", label: "↑ 往客廳臥室", pos: "nav-top" }
    ],
    hotspots: [
      {
        id: "ac_remote",
        label: "冷氣遙控器",
        x: 86, y: 48, w: 11, h: 11,
        action: "ac_remote"
      },
      {
        id: "five_drawer_cabinet",
        label: "白色五斗櫃",
        x: 45, y: 58, w: 17, h: 25,
        action: "cabinet"
      },
      {
        id: "front_door_lock",
        label: "大門密碼鎖",
        x: 68, y: 60, w: 15, h: 22,
        action: "front_door"
      },
      {
        id: "door_tree",
        label: "櫃頂聖誕樹",
        x: 45, y: 39, w: 12, h: 10,
        action: "flavor",
        avatar: "🧦",
        text: "五斗櫃頂端也有聖誕樹跟紅襪子，整個家都充滿聖誕節的味道～"
      }
    ]
  },

  "10_living_room": {
    id: "10_living_room",
    badge: "10",
    name: "臥室與沙發白桌全景",
    image: "assets/scenes/10_living_room.jpg",
    nav: [
      { target: "01_entrance", label: "↓ 回到玄關", pos: "nav-bottom" },
      { target: "03_wardrobe", label: "← 走近衣櫃", pos: "nav-left" },
      { target: "04_bedroom", label: "→ 看向書桌與浴室", pos: "nav-right" }
    ],
    hotspots: [
      {
        id: "snowman_cushion",
        label: "雪人抱枕",
        x: 30, y: 47, w: 10, h: 6,
        action: "flavor",
        avatar: "⛄",
        text: "雪人抱枕軟綿綿的，抱起來超舒服～"
      },
      {
        id: "sofa_plushies",
        label: "小豬與獨角獸",
        x: 3, y: 51, w: 13, h: 11,
        action: "flavor",
        avatar: "🐷",
        text: "粉紅小豬跟獨角獸娃娃正在沙發旁睡午覺，看起來超級療癒！"
      },
      {
        id: "living_sofa",
        label: "舒適沙發",
        x: 16, y: 52, w: 24, h: 12,
        action: "open_jacket_sofa"
      },
      {
        id: "coffee_table",
        label: "白色小茶幾",
        x: 40, y: 53, w: 19, h: 10,
        action: "flavor",
        avatar: "💌",
        text: "白桌上留了一張紙條：『解開遙控器、五斗櫃、浴室鏡子跟筆電的秘密，就能打開大門囉！』"
      },
      {
        id: "wall_tv",
        label: "壁掛電視",
        x: 68, y: 42, w: 10, h: 17,
        action: "flavor",
        avatar: "📺",
        text: "電視關著呢，等逃出房間再一起窩在沙發上看聖誕電影吧！"
      },
      {
        id: "living_window_tree",
        label: "窗邊聖誕樹",
        x: 61, y: 34, w: 11, h: 26,
        action: "flavor",
        avatar: "✨",
        text: "窗外夜色好溫柔，小燈串跟花圈把窗邊裝飾得好浪漫。"
      }
    ]
  },

  "03_wardrobe": {
    id: "03_wardrobe",
    badge: "03",
    name: "衣櫃與除濕機",
    image: "assets/scenes/03_wardrobe.jpg",
    nav: [
      { target: "10_living_room", label: "↓ 回到客廳全景", pos: "nav-bottom" }
    ],
    hotspots: [
      {
        id: "dehumidifier_tree",
        label: "除濕機上的聖誕樹",
        x: 55, y: 69, w: 13, h: 11,
        action: "dehumidifier_tree"
      },
      {
        id: "wardrobe_broom",
        label: "掃把",
        x: 70, y: 44, w: 10, h: 36,
        action: "unlock_title",
        titleText: "【愛乾淨的寶寶01】",
        avatar: "🧹"
      },
      {
        id: "wardrobe_curtain",
        label: "窗簾",
        x: 74, y: 15, w: 24, h: 29,
        action: "flavor",
        avatar: "🧺",
        text: "不是曬衣服，就是在曬衣服的路上。"
      },
      {
        id: "dehumidifier_body",
        label: "除濕機",
        x: 46, y: 80, w: 26, h: 20,
        action: "flavor",
        avatar: "💨",
        text: "除濕機嗡嗡地運轉著，把房間維持在最舒服的乾爽狀態。"
      },
      {
        id: "wardrobe_doors",
        label: "木頭大衣櫃",
        x: 19, y: 34, w: 31, h: 48,
        action: "flavor",
        avatar: "🧥",
        text: "衣櫃裡整齊掛滿了我們的衣服，不過鑰匙不在這裡面喔。"
      },
      {
        id: "wardrobe_wreath",
        label: "衣櫃花圈",
        x: 57, y: 39, w: 13, h: 11,
        action: "flavor",
        avatar: "🎄",
        text: "衣櫃側面也掛著一個精緻的小花圈！"
      }
    ]
  },

  "04_bedroom": {
    id: "04_bedroom",
    badge: "04",
    name: "臥室全景（朝浴室書桌）",
    image: "assets/scenes/04_bedroom.jpg",
    nav: [
      { target: "10_living_room", label: "↓ 回到客廳全景", pos: "nav-bottom" },
      { target: "06_bath_entry", label: "← 走進浴室", pos: "nav-left" },
      { target: "05_desk", label: "↑ 走近書桌", pos: "nav-top" }
    ],
    hotspots: [
      {
        id: "bed_pikachu",
        label: "皮卡丘娃娃",
        x: 58, y: 44, w: 10, h: 10,
        action: "flavor",
        avatar: "⚡",
        text: "皮卡丘閉著眼睛打瞌睡中：『皮卡…皮卡…（聖誕快樂～）』"
      },
      {
        id: "bed_duck",
        label: "黃色小鴨",
        x: 67, y: 51, w: 9, h: 8,
        action: "play_video",
        videoFile: "assets/videos/video__02.mp4",
        videoTitle: "還敢在睡覺時滑手機啊！"
      },
      {
        id: "bed_pig",
        label: "粉紅豬",
        x: 78, y: 54, w: 15, h: 10,
        action: "play_video",
        videoFile: "assets/videos/video__01.mp4",
        videoTitle: "愛睡覺的寶寶最可愛了！"
      },
      {
        id: "bedroom_fan",
        label: "電風扇",
        x: 19, y: 45, w: 14, h: 13,
        action: "flavor",
        avatar: "🌀",
        text: "冬天電風扇休息中～"
      },
      {
        id: "goto_desk_spot",
        label: "書桌與筆電",
        x: 44, y: 39, w: 17, h: 16,
        action: "goto",
        target: "05_desk"
      },
      {
        id: "goto_bath_spot",
        label: "浴室入口",
        x: 0, y: 29, w: 19, h: 32,
        action: "goto",
        target: "06_bath_entry"
      }
    ]
  },

  "05_desk": {
    id: "05_desk",
    badge: "05",
    name: "書桌與壁掛書櫃",
    image: "assets/scenes/05_desk.jpg",
    nav: [
      { target: "04_bedroom", label: "↓ 退回臥室", pos: "nav-bottom" }
    ],
    hotspots: [
      {
        id: "bookshelf_stocking",
        label: "書櫃紅襪子",
        x: 55, y: 36, w: 9, h: 9,
        action: "bookshelf_stocking"
      },
      {
        id: "desk_laptop",
        label: "筆記型電腦",
        x: 36, y: 45, w: 18, h: 10,
        action: "laptop"
      },
      {
        id: "desk_chair",
        label: "電腦椅",
        x: 20, y: 56, w: 34, h: 28,
        action: "flavor",
        avatar: "🪑",
        text: "打開電腦，就是另外一個新世界~最愛玩電腦了嘻嘻"
      },
      {
        id: "bookshelf_tree",
        label: "書櫃聖誕樹",
        x: 50, y: 19, w: 11, h: 10,
        action: "flavor",
        avatar: "🎄",
        text: "書櫃上也有一棵聖誕樹，旁邊繞著溫暖的小燈串。"
      },
      {
        id: "bookshelf_cards",
        label: "左上角的櫃子",
        x: 24, y: 18, w: 20, h: 14,
        action: "flavor",
        avatar: "🃏",
        text: "我最愛的收藏~~~"
      },
      {
        id: "desk_pikachu",
        label: "皮卡丘玩偶",
        x: 72, y: 47, w: 16, h: 11,
        action: "unlock_title",
        titleText: "愛睡覺的皮卡丘",
        avatar: "⚡"
      }
    ]
  },

  "06_bath_entry": {
    id: "06_bath_entry",
    badge: "06",
    name: "浴室入口與洗手台",
    image: "assets/scenes/06_bath_entry.jpg",
    nav: [
      { target: "04_bedroom", label: "↓ 走出浴室", pos: "nav-bottom" },
      { target: "07_bath_toilet", label: "→ 往內看浴室", pos: "nav-right" }
    ],
    hotspots: [
      {
        id: "bath_mirror",
        label: "浴室鏡子",
        x: 39, y: 30, w: 20, h: 20,
        action: "bath_mirror"
      },
      {
        id: "bath_sink",
        label: "洗手台衛生用品",
        x: 37, y: 49, w: 32, h: 14,
        action: "unlock_title",
        titleText: "【愛乾淨的寶寶02】",
        avatar: "🧴"
      },
      {
        id: "bath_cabinet",
        label: "洗手台下的櫃子",
        x: 38, y: 63, w: 30, h: 14,
        action: "open_perfume_cabinet"
      },
      {
        id: "bath_mini_bot",
        label: "櫃底神祕圓盤",
        x: 39, y: 77, w: 10, h: 5,
        action: "flavor",
        avatar: "🤖",
        text: "洗手台底下躲著一個小圓盤，是體重計還是掃地機呢？"
      }
    ]
  },

  "07_bath_toilet": {
    id: "07_bath_toilet",
    badge: "07",
    name: "馬桶與乾濕分離門",
    image: "assets/scenes/07_bath_toilet.jpg",
    nav: [
      { target: "06_bath_entry", label: "← 回到洗手台", pos: "nav-left" },
      { target: "09_shower_door", label: "→ 靠近淋浴間", pos: "nav-right" }
    ],
    hotspots: [
      {
        id: "shower_glass_from_toilet",
        label: "乾濕分離玻璃門",
        x: 38, y: 16, w: 58, h: 74,
        action: "goto",
        target: "09_shower_door"
      },
      {
        id: "panasonic_vent",
        label: "暖風乾燥機",
        x: 30, y: 0, w: 36, h: 13,
        action: "flavor",
        avatar: "🌬️",
        text: "Panasonic 暖風機！冬天洗澡有它真的超幸福～"
      },
      {
        id: "santa_sticker",
        label: "聖誕老人貼紙",
        x: 7, y: 52, w: 10, h: 9,
        action: "flavor",
        avatar: "🎅",
        text: "上廁所要乖乖沖水跟洗手喔~"
      },
      {
        id: "bath_trash_bin",
        label: "垃圾桶",
        x: 11, y: 74, w: 15, h: 18,
        action: "unlock_title",
        titleText: "【愛乾淨的寶寶03】",
        avatar: "🗑️"
      },
      {
        id: "towel_rack",
        label: "毛巾架與小襪子",
        x: 5, y: 38, w: 35, h: 15,
        action: "flavor",
        avatar: "🧽",
        text: "黃色髮帶跟沐浴球掛在一起，旁邊還有一隻小聖誕襪。"
      },
      {
        id: "days_color_mat",
        label: "DAYS COLOR 地墊",
        x: 52, y: 86, w: 38, h: 14,
        action: "flavor",
        avatar: "🦶",
        text: "踩起來軟綿綿的吸水地墊～"
      }
    ]
  },

  "09_shower_door": {
    id: "09_shower_door",
    badge: "09",
    name: "淋浴間玻璃門",
    image: "assets/scenes/09_shower_door.jpg",
    nav: [
      { target: "07_bath_toilet", label: "← 退回馬桶區", pos: "nav-left" }
    ],
    hotspots: [
      {
        id: "shower_handle",
        label: "玻璃門把（進入淋浴間）",
        x: 24, y: 54, w: 14, h: 18,
        action: "enter_shower"
      },
      {
        id: "shower_door_glass",
        label: "拉開玻璃門",
        x: 28, y: 14, w: 56, h: 74,
        action: "enter_shower"
      }
    ]
  },

  "08_shower_head": {
    id: "08_shower_head",
    badge: "08",
    name: "淋浴間花灑",
    image: "assets/scenes/08_shower_head.jpg",
    nav: [
      { target: "09_shower_door", label: "↓ 走出淋浴間", pos: "nav-bottom" }
    ],
    hotspots: [
      {
        id: "shower_faucet",
        label: "熱水龍頭開關",
        x: 31, y: 60, w: 17, h: 13,
        action: "turn_hot_water"
      },
      {
        id: "shower_head_top",
        label: "蓮蓬頭",
        x: 32, y: 23, w: 13, h: 13,
        action: "flavor",
        avatar: "🚿",
        text: "亮晶晶的蓮蓬頭，轉開底下的熱水開關就會有熱騰騰的水氣喔！"
      },
      {
        id: "floor_drain",
        label: "地板排水孔",
        x: 32, y: 86, w: 20, h: 11,
        action: "flavor",
        avatar: "💧",
        text: "排水孔乾乾淨淨的，沒有卡東西。"
      }
    ]
  }
};
