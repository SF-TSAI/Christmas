(() => {
  // ─── 遊戲狀態 ───
  const initialState = () => ({
    currentScene: "01_entrance",
    inventory: [],
    selectedItem: null,
    soundEnabled: true,
    showHotspots: false,
    flags: {
      gotBattery: false,
      acFixed: false,
      gotCabinetKey: false,
      cabinetOpened: false,
      showerDoorOpened: false,
      hotWaterOn: false,
      mirrorRevealed: false,
      gotLaptopNote: false,
      laptopUnlocked: false,
      fridgePickedFood: null, // 冰箱三選一稱號只能拿一次
      escaped: false
    },
    unlockedMemories: [],
    unlockedTitles: [],
    unlockedGifts: []
  });

  let state = initialState();
  let keypadContext = null; // { target: 'laptop' | 'door', expected: '0520' | '0817', buffer: '' }

  // ─── DOM 參照 ───
  const $ = (id) => document.getElementById(id);
  const titleScreen = $("title-screen");
  const gameApp = $("game-app");
  const endingScreen = $("ending-screen");

  const sceneBadge = $("scene-badge");
  const sceneTitle = $("scene-title");
  const sceneImg = $("scene-img");
  const steamOverlay = $("steam-overlay");
  const hotspotLayer = $("hotspot-layer");
  const navLayer = $("nav-layer");

  const dialogueAvatar = $("dialogue-avatar");
  const dialogueText = $("dialogue-text");
  const inventorySlots = $("inventory-slots");

  const clueProgress = $("clue-progress");
  const memoryProgress = $("memory-progress");
  const titleProgress = $("title-progress");
  const giftProgress = $("gift-progress");
  const endingBgm = $("ending-bgm");

  function playEndingMusic() {
    if (!state.soundEnabled || !endingBgm) return;
    endingBgm.volume = 0.65;
    endingBgm.play().catch(() => {});
  }

  function stopEndingMusic(reset = false) {
    if (!endingBgm) return;
    endingBgm.pause();
    if (reset) endingBgm.currentTime = 0;
  }

  // ─── 音效系統 (Web Audio API，免外部音檔) ───
  let audioCtx = null;
  function playTone(freq, duration = 0.12, type = "sine", delay = 0) {
    if (!state.soundEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + delay);
      osc.stop(audioCtx.currentTime + delay + duration);
    } catch {
      // 忽略瀏覽器音效限制
    }
  }

  const sfx = {
    click: () => playTone(520, 0.06, "triangle"),
    pickup: () => {
      playTone(587, 0.1, "sine", 0);
      playTone(880, 0.16, "sine", 0.08);
    },
    unlock: () => {
      playTone(523, 0.12, "triangle", 0);
      playTone(659, 0.12, "triangle", 0.1);
      playTone(784, 0.22, "triangle", 0.2);
    },
    error: () => {
      playTone(220, 0.12, "sawtooth", 0);
      playTone(180, 0.18, "sawtooth", 0.1);
    },
    win: () => {
      [523, 659, 784, 1046].forEach((f, i) => playTone(f, 0.22, "triangle", i * 0.12));
    }
  };

  // ─── 對話與道具 ───
  function say(text, avatar = "🎄") {
    dialogueAvatar.textContent = avatar;
    dialogueText.textContent = text;
  }

  function addItem(itemId) {
    if (!state.inventory.includes(itemId)) {
      state.inventory.push(itemId);
      state.selectedItem = itemId;
      sfx.pickup();
      renderInventory();
    }
  }

  function removeItem(itemId) {
    state.inventory = state.inventory.filter((id) => id !== itemId);
    if (state.selectedItem === itemId) {
      state.selectedItem = null;
    }
    renderInventory();
  }

  function renderInventory() {
    inventorySlots.innerHTML = "";
    if (state.inventory.length === 0) {
      inventorySlots.innerHTML = `<span class="empty-inv">還沒有拿到任何道具喔</span>`;
      return;
    }
    state.inventory.forEach((id) => {
      const item = ITEMS[id];
      const btn = document.createElement("button");
      btn.className = "inv-item" + (state.selectedItem === id ? " selected" : "");
      btn.innerHTML = `<span>${item.icon}</span><span>${item.name}</span>`;
      btn.title = item.desc;
      btn.addEventListener("click", () => {
        sfx.click();
        state.selectedItem = state.selectedItem === id ? null : id;
        say(`${item.icon} ${item.name}：${item.desc}`, item.icon);
        renderInventory();
      });
      inventorySlots.appendChild(btn);
    });
  }

  // ─── 稱號系統 ───
  function grantTitle(titleText, avatar = "🏆") {
    if (!state.unlockedTitles.includes(titleText)) {
      state.unlockedTitles.push(titleText);
      sfx.pickup();
      updateHudCounters();
    } else {
      sfx.click();
    }
    say(`已獲得稱號: ${titleText}`, avatar);
  }

  // ─── 聖誕禮物與滿分愛意成就系統 ───
  function grantGift(giftId, giftName, avatar = "🎁") {
    const isNew = !state.unlockedGifts.includes(giftId);
    if (isNew) {
      state.unlockedGifts.push(giftId);
      updateHudCounters();
    }

    const allDone = state.unlockedGifts.length === CHRISTMAS_GIFTS.length;
    if (isNew && allDone) {
      sfx.win();
      say(`已獲得聖誕禮物: ${giftName} 🎉 已獲得成就：只屬於你的滿分愛意`, "🏅");
      renderGiftsModal();
      openModal("gifts-modal");
    } else {
      if (isNew) sfx.pickup();
      else sfx.click();
      say(`已獲得聖誕禮物: ${giftName}`, avatar);
    }
  }

  // ─── 回憶系統 ───
  function unlockMemory(memoryId) {
    const mem = MEMORIES.find((m) => m.id === memoryId);
    if (!mem) return;
    if (!state.unlockedMemories.includes(memoryId)) {
      state.unlockedMemories.push(memoryId);
      updateHudCounters();
    }
    showMemoryModal(mem);
  }

  function showMemoryModal(mem) {
    const img = $("memory-img");
    const fallback = $("memory-fallback");
    $("memory-ribbon").textContent = `✨ ${mem.date} ✨`;
    $("memory-date").textContent = mem.date;
    $("memory-title").textContent = mem.title;
    $("memory-text").textContent = mem.text;

    const banner = $("memory-clue-banner");
    if (mem.id !== "memory_05") {
      banner.classList.remove("hidden");
      banner.textContent = `🔐 獲得大門密碼線索：【 ${mem.clueSymbol} = ${mem.clueDigit} 】`;
    } else {
      banner.classList.add("hidden");
      playEndingMusic();
    }

    fallback.classList.add("hidden");
    img.classList.remove("hidden");
    img.src = mem.file;
    img.onerror = () => {
      img.classList.add("hidden");
      fallback.classList.remove("hidden");
      $("fallback-emoji").textContent = mem.emoji;
      $("fallback-hint").innerHTML =
        `這裡可以放你們的甜蜜合照！<br/>只要把照片放進 <code>${mem.file}</code> 就會自動顯示囉 💕`;
    };

    openModal("memory-modal");
  }

  function updateHudCounters() {
    const clueCount = [
      state.flags.acFixed,
      state.flags.cabinetOpened,
      state.flags.mirrorRevealed,
      state.flags.laptopUnlocked
    ].filter(Boolean).length;
    clueProgress.textContent = `${clueCount}/4`;
    memoryProgress.textContent = `${state.unlockedMemories.length}/${MEMORIES.length}`;
    titleProgress.textContent = `${state.unlockedTitles.length}`;
    giftProgress.textContent = `${state.unlockedGifts.length}/${CHRISTMAS_GIFTS.length}`;
  }

  // ─── 場景渲染 ───
  function goToScene(sceneId) {
    if (!SCENES[sceneId]) return;
    state.currentScene = sceneId;
    const scene = SCENES[sceneId];

    sceneBadge.textContent = scene.badge;
    sceneTitle.textContent = scene.name;
    sceneImg.src = scene.image;

    const isBath = ["06_bath_entry", "07_bath_toilet", "08_shower_head", "09_shower_door"].includes(sceneId);
    if (isBath && state.flags.hotWaterOn) {
      steamOverlay.classList.remove("hidden");
    } else {
      steamOverlay.classList.add("hidden");
    }

    hotspotLayer.innerHTML = "";
    scene.hotspots.forEach((hs) => {
      const el = document.createElement("div");
      el.className = "hotspot";
      el.dataset.id = hs.id;
      el.style.left = `${hs.x}%`;
      el.style.top = `${hs.y}%`;
      el.style.width = `${hs.w}%`;
      el.style.height = `${hs.h}%`;
      el.innerHTML = `<span class="hotspot-badge">${hs.label}</span>`;
      el.addEventListener("click", () => handleHotspot(hs));
      hotspotLayer.appendChild(el);
    });

    navLayer.innerHTML = "";
    scene.nav.forEach((n) => {
      const btn = document.createElement("button");
      btn.className = `nav-btn ${n.pos}`;
      btn.textContent = n.label;
      btn.addEventListener("click", () => {
        sfx.click();
        goToScene(n.target);
      });
      navLayer.appendChild(btn);
    });
  }

  // ─── 熱區互動邏輯 ───
  function handleHotspot(hs) {
    if (hs.action === "flavor") {
      sfx.click();
      say(hs.text, hs.avatar || "💬");
      return;
    }

    if (hs.action === "goto") {
      sfx.click();
      goToScene(hs.target);
      return;
    }

    if (hs.action === "unlock_title") {
      grantTitle(hs.titleText, hs.avatar || "🏆");
      return;
    }

    if (hs.action === "unlock_gift") {
      grantGift(hs.giftId, hs.giftName, hs.avatar || "🎁");
      return;
    }

    if (hs.action === "open_cake_cabinet") {
      sfx.click();
      const gotCake = state.unlockedGifts.includes("gift_cake");
      $("cake-feedback").textContent = gotCake ? "已獲得聖誕禮物: 酸甜可口的愛🍓" : "";
      openModal("cake-modal");
      return;
    }

    if (hs.action === "open_jacket_sofa") {
      sfx.click();
      const gotJacket = state.unlockedGifts.includes("gift_sofa");
      $("jacket-feedback").textContent = gotJacket ? "已獲得聖誕禮物: 時尚又溫暖的愛🧥" : "";
      openModal("jacket-modal");
      return;
    }

    if (hs.action === "open_perfume_cabinet") {
      sfx.click();
      const gotPuzzle = state.unlockedGifts.includes("gift_bloom");
      $("puzzle-gift-feedback").textContent = gotPuzzle ? "已獲得聖誕禮物: 拼湊完整的愛 🧩" : "";
      openModal("puzzle-gift-modal");
      return;
    }

    if (hs.action === "play_video") {
      sfx.unlock();
      openVideoModal(hs.videoFile, hs.videoTitle);
      return;
    }

    switch (hs.action) {
      case "fridge_stocking":
        if (!state.flags.gotBattery) {
          state.flags.gotBattery = true;
          addItem("battery");
          say("摸摸冰箱上的聖誕襪，裡面居然藏著一顆【遙控器電池】！", "🧦");
        } else {
          sfx.click();
          say("冰箱上的聖誕襪已經空囉～", "🧦");
        }
        break;

      case "open_fridge":
        sfx.click();
        renderFridgeModal();
        openModal("fridge-modal");
        break;

      case "ac_remote":
        if (state.flags.acFixed) {
          sfx.click();
          say("遙控器螢幕亮著 25°C，顯示著密碼線索：【 ★ = 0 】。", "❄️");
        } else if (state.selectedItem === "battery") {
          removeItem("battery");
          state.flags.acFixed = true;
          sfx.unlock();
          say("裝上電池了！遙控器嗶一聲亮起來，螢幕上跳出一段回憶與密碼線索【 ★ = 0 】！", "✨");
          unlockMemory("memory_01");
        } else {
          sfx.click();
          say("冷氣遙控器螢幕暗暗的，好像沒電了，需要找一顆電池來裝！", "🔋");
        }
        break;

      case "dehumidifier_tree":
        if (!state.flags.gotCabinetKey) {
          state.flags.gotCabinetKey = true;
          addItem("cabinet_key");
          say("把除濕機上的小聖誕樹拿起來看…底下居然壓著一把【黃色小鴨鑰匙】！", "🎄");
        } else {
          sfx.click();
          say("小聖誕樹乖乖站在除濕機上面，好可愛！", "🎄");
        }
        break;

      case "cabinet":
        if (state.flags.cabinetOpened) {
          sfx.click();
          say("五斗櫃抽屜已經打開了，裡面的小紙條寫著：【 ♥ = 8 】。", "🗄️");
        } else if (state.selectedItem === "cabinet_key") {
          removeItem("cabinet_key");
          state.flags.cabinetOpened = true;
          sfx.unlock();
          say("咔嚓！用黃色小鴨鑰匙打開了五斗櫃！裡面藏著一張回憶照片和線索【 ♥ = 8 】！", "🎉");
          unlockMemory("memory_02");
        } else {
          sfx.click();
          say("白色五斗櫃的第二層鎖住了，鑰匙孔旁畫著一隻黃色小鴨。", "🔒");
        }
        break;

      case "enter_shower":
        sfx.click();
        if (!state.flags.showerDoorOpened) {
          state.flags.showerDoorOpened = true;
          say("拉開黑框玻璃門，走進淋浴間！", "🚪");
        }
        goToScene("08_shower_head");
        break;

      case "turn_hot_water":
        if (!state.flags.hotWaterOn) {
          state.flags.hotWaterOn = true;
          sfx.unlock();
          steamOverlay.classList.remove("hidden");
          say("嘩啦啦～熱水打開了！整間浴室開始冒出暖呼呼的白色水蒸氣，去看看洗手台的鏡子吧！", "♨️");
        } else {
          sfx.click();
          say("熱水正溫暖地流著，浴室裡滿滿都是水蒸氣。", "♨️");
        }
        break;

      case "bath_mirror":
        if (!state.flags.hotWaterOn) {
          sfx.click();
          say("鏡面乾淨得有點可疑…上面好像塗了防霧蠟，要打開淋浴間的『熱水』起霧才看得到字！", "🪞");
        } else if (!state.flags.mirrorRevealed) {
          state.flags.mirrorRevealed = true;
          sfx.unlock();
          say("哇！水蒸氣在鏡子上浮出了一個愛心和暗號：【 ❄ = 1 】，還掉出一張回憶照！", "🫧");
          unlockMemory("memory_03");
        } else {
          sfx.click();
          say("鏡子上的霧氣清楚顯示著：【 ❄ = 1 】。", "🪞");
        }
        break;

      case "bookshelf_stocking":
        if (!state.flags.gotLaptopNote) {
          state.flags.gotLaptopNote = true;
          addItem("laptop_note");
          say("伸手摸摸壁掛書櫃的紅襪子，裡面塞著一張【筆電密碼紙條】！", "🧦");
        } else {
          sfx.click();
          say("紅襪子裡已經空了，紙條寫著筆電密碼是『0520』喔！", "🧦");
        }
        break;

      case "laptop":
        if (state.flags.laptopUnlocked) {
          sfx.click();
          say("筆電螢幕開著我們的聖誕卡片，上面寫著密碼線索：【 🔔 = 7 】。", "💻");
        } else {
          sfx.click();
          openKeypad("laptop", "💻 輸入筆電密碼", "提示：藏在書櫃上的聖誕襪裡喔（4位數）", "0520");
        }
        break;

      case "front_door":
        if (state.flags.escaped) {
          showEnding();
        } else {
          sfx.click();
          openKeypad(
            "door",
            "🚪 大門聖誕密碼鎖",
            "依序輸入四個線索符號的數字：★  ♥  ❄  🔔",
            "0817"
          );
        }
        break;
    }
  }

  // ─── 冰箱隱藏互動（三種稱號擇一） ───
  function renderFridgeModal() {
    const grid = $("fridge-grid");
    const feedback = $("fridge-feedback");
    const desc = $("fridge-desc");
    const pickedId = state.flags.fridgePickedFood;

    grid.innerHTML = "";
    if (pickedId) {
      const pickedFood = FRIDGE_FOODS.find((f) => f.id === pickedId);
      desc.textContent = "你已經從冰箱拿過食物囉（三個稱號只能擇一獲得）！";
      feedback.textContent = `你選了 ${pickedFood.icon} ${pickedFood.name} → 已獲得稱號: ${pickedFood.title}`;
    } else {
      desc.textContent = "裡面冰了可樂、雞蛋、芭樂、巧克力、菠菜！只能選一樣拿起來喔～";
      feedback.textContent = "";
    }

    FRIDGE_FOODS.forEach((food) => {
      const btn = document.createElement("button");
      btn.className = "fridge-item" + (pickedId === food.id ? " picked" : "");
      btn.innerHTML = `<span>${food.icon}</span><span>${food.name}</span>`;
      btn.disabled = Boolean(pickedId);
      btn.addEventListener("click", () => {
        if (state.flags.fridgePickedFood) return;
        state.flags.fridgePickedFood = food.id;
        grantTitle(food.title, food.icon);
        renderFridgeModal();
      });
      grid.appendChild(btn);
    });
  }

  // ─── 隱藏影片彈窗 ───
  function openVideoModal(videoFile, videoTitle) {
    const video = $("hidden-video");
    const fallback = $("video-fallback");
    $("video-title").textContent = `「${videoTitle}」`;
    say(`發現隱藏影片：「${videoTitle}」`, "🎬");

    fallback.classList.add("hidden");
    video.classList.remove("hidden");
    video.src = videoFile;
    video.onerror = () => {
      video.classList.add("hidden");
      fallback.classList.remove("hidden");
      $("video-fallback-hint").innerHTML =
        `這裡是隱藏影片彩蛋！<br/>只要把影片放進 <code>${videoFile}</code> 就會直接播放囉 🎬`;
    };
    openModal("video-modal");
    video.play().catch(() => {});
  }

  // ─── 密碼鎖系統 ───
  function openKeypad(target, title, desc, expected) {
    keypadContext = { target, expected, buffer: "" };
    $("keypad-title").textContent = title;
    $("keypad-desc").textContent = desc;
    $("keypad-feedback").textContent = "";
    renderKeypadDisplay();
    openModal("keypad-modal");
  }

  function renderKeypadDisplay() {
    if (!keypadContext) return;
    const chars = keypadContext.buffer.split("");
    while (chars.length < 4) chars.push("_");
    $("keypad-display").textContent = chars.join(" ");
  }

  function handleKeypadInput(key) {
    if (!keypadContext) return;
    if (key === "clear") {
      sfx.click();
      keypadContext.buffer = "";
      $("keypad-feedback").textContent = "";
      renderKeypadDisplay();
      return;
    }
    if (key === "enter") {
      if (keypadContext.buffer === keypadContext.expected) {
        sfx.unlock();
        closeModal("keypad-modal");
        if (keypadContext.target === "laptop") {
          state.flags.laptopUnlocked = true;
          removeItem("laptop_note");
          say("叮咚！筆電解鎖成功！螢幕跳出超可愛的回憶和最後一個線索【 🔔 = 7 】！", "💻");
          unlockMemory("memory_04");
        } else if (keypadContext.target === "door") {
          state.flags.escaped = true;
          sfx.win();
          if (!state.unlockedMemories.includes("memory_05")) {
            state.unlockedMemories.push("memory_05");
            updateHudCounters();
          }
          showEnding();
        }
      } else {
        sfx.error();
        $("keypad-feedback").textContent = "密碼不對喔，再檢查一下線索吧！";
        keypadContext.buffer = "";
        renderKeypadDisplay();
      }
      return;
    }
    if (/^\d$/.test(key) && keypadContext.buffer.length < 4) {
      sfx.click();
      keypadContext.buffer += key;
      $("keypad-feedback").textContent = "";
      renderKeypadDisplay();
    }
  }

  // ─── 提示系統 ───
  function showSmartHint() {
    sfx.click();
    let targetScene = null;
    let targetHotspot = null;
    let msg = "";

    if (!state.flags.gotBattery) {
      targetScene = "01_entrance";
      targetHotspot = "fridge_stocking";
      msg = "💡 提示：在「01 玄關與流理台走道」摸摸冰箱上的【聖誕襪】看看！";
    } else if (!state.flags.acFixed) {
      targetScene = "02_door";
      targetHotspot = "ac_remote";
      msg = "💡 提示：去「02 大門與五斗櫃」，點選道具欄的電池並點擊牆上的【冷氣遙控器】！";
    } else if (!state.flags.gotCabinetKey) {
      targetScene = "03_wardrobe";
      targetHotspot = "dehumidifier_tree";
      msg = "💡 提示：去「03 衣櫃與除濕機」，檢查看看除濕機上的【迷你聖誕樹】！";
    } else if (!state.flags.cabinetOpened) {
      targetScene = "02_door";
      targetHotspot = "five_drawer_cabinet";
      msg = "💡 提示：去「02 大門與五斗櫃」，用黃色小鴨鑰匙打開【白色五斗櫃】！";
    } else if (!state.flags.hotWaterOn) {
      targetScene = "08_shower_head";
      targetHotspot = "shower_faucet";
      msg = "💡 提示：走進浴室 → 穿過玻璃門到「08 淋浴間花灑」，轉開【熱水龍頭】！";
    } else if (!state.flags.mirrorRevealed) {
      targetScene = "06_bath_entry";
      targetHotspot = "bath_mirror";
      msg = "💡 提示：浴室起霧囉！快回到「06 浴室入口與洗手台」看看【浴室鏡子】！";
    } else if (!state.flags.gotLaptopNote) {
      targetScene = "05_desk";
      targetHotspot = "bookshelf_stocking";
      msg = "💡 提示：去「05 書桌與壁掛書櫃」，翻翻書櫃上掛著的【紅襪子】！";
    } else if (!state.flags.laptopUnlocked) {
      targetScene = "05_desk";
      targetHotspot = "desk_laptop";
      msg = "💡 提示：在「05 書桌與壁掛書櫃」打開【筆電】，輸入紅襪子裡的密碼 0520！";
    } else {
      targetScene = "02_door";
      targetHotspot = "front_door_lock";
      msg = "💡 提示：四個數字都集齊囉！去「02 大門與五斗櫃」點擊大門鎖輸入【0817】吧！";
    }

    say(msg, "💡");
    if (state.currentScene === targetScene && targetHotspot) {
      const el = hotspotLayer.querySelector(`[data-id="${targetHotspot}"]`);
      if (el) {
        el.classList.add("hint-pulse");
        setTimeout(() => el.classList.remove("hint-pulse"), 3500);
      }
    }
  }

  // ─── 彈窗渲染：地圖 / 線索 / 相簿 / 稱號 / 結局 ───
  function renderMapModal() {
    const grid = $("map-grid");
    grid.innerHTML = "";
    const order = [
      "01_entrance",
      "02_door",
      "03_wardrobe",
      "04_bedroom",
      "05_desk",
      "06_bath_entry",
      "07_bath_toilet",
      "08_shower_head",
      "09_shower_door",
      "10_living_room"
    ];
    order.forEach((id) => {
      const sc = SCENES[id];
      const btn = document.createElement("button");
      btn.className = "map-node" + (state.currentScene === id ? " current" : "");
      btn.innerHTML = `<span class="room-tag">${sc.badge}</span><span>${sc.name}</span>`;
      btn.addEventListener("click", () => {
        sfx.click();
        closeModal("map-modal");
        goToScene(id);
      });
      grid.appendChild(btn);
    });
  }

  function renderCluesModal() {
    const list = $("clues-list");
    list.innerHTML = "";
    const statuses = [
      state.flags.acFixed,
      state.flags.cabinetOpened,
      state.flags.mirrorRevealed,
      state.flags.laptopUnlocked
    ];
    MEMORIES.slice(0, 4).forEach((mem, idx) => {
      const unlocked = statuses[idx];
      const div = document.createElement("div");
      div.className = "clue-slot" + (unlocked ? " unlocked" : "");
      div.innerHTML = `
        <div class="clue-symbol">${mem.clueSymbol}</div>
        <div class="clue-digit">${unlocked ? mem.clueDigit : "?"}</div>
        <div class="clue-source">${unlocked ? mem.clueDesc : "尚未解開"}</div>
      `;
      list.appendChild(div);
    });
  }

  function renderAlbumModal() {
    const grid = $("album-grid");
    grid.innerHTML = "";
    MEMORIES.forEach((mem) => {
      const unlocked = state.unlockedMemories.includes(mem.id);
      const item = document.createElement("div");
      item.className = "album-item" + (unlocked ? "" : " locked");
      item.innerHTML = `
        <div class="album-thumb">
          ${unlocked ? `<img src="${mem.file}" alt="${mem.title}" onerror="this.outerHTML='${mem.emoji}'" />` : "🔒"}
        </div>
        <div class="album-meta">
          <h4>${unlocked ? mem.title : "尚未解鎖的回憶"}</h4>
          <p>${unlocked ? mem.date : "解開房間謎題即可收集"}</p>
        </div>
      `;
      if (unlocked) {
        item.addEventListener("click", () => {
          sfx.click();
          closeModal("album-modal");
          showMemoryModal(mem);
        });
      }
      grid.appendChild(item);
    });
  }

  function renderTitlesModal() {
    const list = $("titles-list");
    list.innerHTML = "";
    if (state.unlockedTitles.length === 0) {
      list.innerHTML = `<div class="title-badge-row empty">還沒有獲得任何稱號，多點點房間裡的物品吧！</div>`;
      return;
    }
    state.unlockedTitles.forEach((t) => {
      const row = document.createElement("div");
      row.className = "title-badge-row";
      row.innerHTML = `<span>🏆</span><span>${t}</span>`;
      list.appendChild(row);
    });
  }

  function renderGiftsModal() {
    const list = $("gifts-list");
    const achievement = $("gifts-achievement");
    list.innerHTML = "";

    CHRISTMAS_GIFTS.forEach((g) => {
      const unlocked = state.unlockedGifts.includes(g.id);
      const row = document.createElement("div");
      row.className = "title-badge-row" + (unlocked ? "" : " empty");
      row.innerHTML = unlocked
        ? `<span>${g.icon}</span><span>已獲得聖誕禮物：${g.name}</span>`
        : `<span>🎁</span><span>尚未發現（線索：${g.source}）</span>`;
      list.appendChild(row);
    });

    if (state.unlockedGifts.length === CHRISTMAS_GIFTS.length) {
      achievement.classList.remove("hidden");
    } else {
      achievement.classList.add("hidden");
    }
  }

  function showEnding() {
    const finalMem = MEMORIES[4];
    const container = $("ending-polaroid");
    container.innerHTML = `
      <div class="polaroid-frame" style="margin-bottom:14px;">
        <div class="polaroid-photo-wrap">
          <img src="${finalMem.file}" alt="${finalMem.title}"
            onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');" />
          <div class="memory-fallback hidden">
            <div class="fallback-emoji">${finalMem.emoji}</div>
            <div class="fallback-hint">可把壓軸合照放進 <code>${finalMem.file}</code> 喔 💕</div>
          </div>
        </div>
        <div class="polaroid-caption">
          <span class="memory-date">${finalMem.date}</span>
          <h4>${finalMem.title}</h4>
        </div>
      </div>
    `;
    endingScreen.classList.remove("hidden");
    playEndingMusic();
  }

  function openModal(id) {
    $(id).classList.remove("hidden");
  }

  function closeModal(id) {
    $(id).classList.add("hidden");
    if (id === "video-modal") {
      const video = $("hidden-video");
      video.pause();
    }
  }

  // ─── 事件綁定 ───
  $("btn-start").addEventListener("click", () => {
    sfx.unlock();
    titleScreen.classList.add("hidden");
    gameApp.classList.remove("hidden");
    goToScene("01_entrance");
    renderInventory();
    updateHudCounters();
  });

  $("btn-map").addEventListener("click", () => {
    sfx.click();
    renderMapModal();
    openModal("map-modal");
  });

  $("btn-clues").addEventListener("click", () => {
    sfx.click();
    renderCluesModal();
    openModal("clues-modal");
  });

  $("btn-album").addEventListener("click", () => {
    sfx.click();
    renderAlbumModal();
    openModal("album-modal");
  });

  $("btn-titles").addEventListener("click", () => {
    sfx.click();
    renderTitlesModal();
    openModal("titles-modal");
  });

  $("btn-gifts").addEventListener("click", () => {
    sfx.click();
    renderGiftsModal();
    openModal("gifts-modal");
  });

  $("btn-strawberry-cake").addEventListener("click", () => {
    $("cake-feedback").textContent = "已獲得聖誕禮物: 酸甜可口的愛🍓";
    grantGift("gift_cake", "酸甜可口的愛🍓", "🍰");
  });

  $("btn-leather-jacket").addEventListener("click", () => {
    $("jacket-feedback").textContent = "已獲得聖誕禮物: 時尚又溫暖的愛🧥";
    grantGift("gift_sofa", "時尚又溫暖的愛🧥", "🧥");
  });

  $("btn-puzzle-gift").addEventListener("click", () => {
    $("puzzle-gift-feedback").textContent = "已獲得聖誕禮物: 拼湊完整的愛 🧩";
    grantGift("gift_bloom", "拼湊完整的愛 🧩", "🧩");
  });

  const btnToggleHotspots = $("btn-toggle-hotspots");
  if (btnToggleHotspots) {
    btnToggleHotspots.addEventListener("click", () => {
      sfx.click();
      state.showHotspots = !state.showHotspots;
      btnToggleHotspots.classList.toggle("active", state.showHotspots);
      hotspotLayer.classList.toggle("show-hotspots", state.showHotspots);
      say(
        state.showHotspots
          ? "🔍 已開啟互動點提示！所有可點擊的地方都標出來囉～"
          : "🔍 已關閉互動點提示，恢復原本純淨畫面。",
        "🔍"
      );
    });
  }

  $("btn-hint").addEventListener("click", showSmartHint);

  $("btn-sound").addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    $("btn-sound").textContent = state.soundEnabled ? "🔊" : "🔇";
    if (state.soundEnabled) {
      sfx.click();
      if (!endingScreen.classList.contains("hidden")) {
        playEndingMusic();
      }
    } else {
      stopEndingMusic(false);
    }
  });

  $("keypad-grid").addEventListener("click", (e) => {
    const btn = e.target.closest(".key-btn");
    if (!btn) return;
    handleKeypadInput(btn.dataset.key);
  });

  document.addEventListener("keydown", (e) => {
    if ($("keypad-modal").classList.contains("hidden")) return;
    if (/^\d$/.test(e.key)) handleKeypadInput(e.key);
    else if (e.key === "Backspace") handleKeypadInput("clear");
    else if (e.key === "Enter") handleKeypadInput("enter");
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.click();
      closeModal(btn.dataset.close);
    });
  });

  $("btn-view-album-end").addEventListener("click", () => {
    sfx.click();
    renderAlbumModal();
    openModal("album-modal");
  });

  $("btn-replay").addEventListener("click", () => {
    sfx.click();
    stopEndingMusic(true);
    state = initialState();
    endingScreen.classList.add("hidden");
    goToScene("01_entrance");
    renderInventory();
    updateHudCounters();
    say("歡迎回到我們的溫馨小窩！四處點點看尋找線索吧～", "🎄");
  });

  // ─── 雪花飄落背景特效 ───
  function initSnow() {
    const canvas = $("snow-canvas");
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakes = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 3 + 1.5,
      speed: Math.random() * 0.8 + 0.35,
      drift: Math.random() * 0.6 - 0.3
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
      ctx.beginPath();
      flakes.forEach((f) => {
        ctx.moveTo(f.x, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        f.y += f.speed;
        f.x += f.drift;
        if (f.y > height + 5) {
          f.y = -5;
          f.x = Math.random() * width;
        }
        if (f.x > width + 5) f.x = -5;
        if (f.x < -5) f.x = width + 5;
      });
      ctx.fill();
      requestAnimationFrame(tick);
    }
    tick();
  }

  initSnow();
})();
