const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const PLAYER_STORAGE_KEY = "F8_PLAYER";

const cd = $(".cd");
const heading = $("header h2");
const cdThumb = $(".cd-thumb");
const audio = $("#audio");
const playBtn = $(".btn-toggle-play");
const play = $(".player");
const progress = $("#progress");
const nextBtn = $(".btn-next");
const prevBtn = $(".btn-prev");
const randomBtn = $(".btn-random");
const repeatBtn = $(".btn-repeat");
const playlist = $(".playlist");

const app = {
  currentIndex: 0,
  isPlaying: false,
  isRandom: false,
  isRepeat: false,
  configs: (() => {
    const stored = localStorage.getItem(PLAYER_STORAGE_KEY);
    if (!stored || stored === "undefined") {
      return {};
    }
    try {
      return JSON.parse(stored);
    } catch (e) {
      return {};
    }
  })(),
  songs: [
    {
      name: "TruE",
      singer: "HOYO-MiX · 黄龄 · 文驰 · TetraCalyx",
      path: "./assets/songs/TruE.mp3",
      image: "./assets/img/TruE.jpg",
      isFavorite: false,
    },
    {
      name: "Regression",
      singer: "Ayanga",
      path: "./assets/songs/Regression - Honkai Impact 3rd Theme Song Performed by- Ayanga - Honkai Impact 3rd.mp3",
      image: "./assets/img/Regression.jpg",
      isFavorite: false,
    },
    {
      name: "Rubia",
      singer: "Zhou Shen",
      path: "./assets/songs/Rubia (Performed by Zhou Shen) - Honkai Impact 3rd.mp3",
      image: "./assets/img/Rubia.jpg",
      isFavorite: false,
    },
    {
      name: "Starfall",
      singer: "TIA RAY",
      path: "./assets/songs/[Starfall] (Performed by TIA RAY) - Honkai Impact 3rd OST.mp3",
      image: "./assets/img/Starfall.jpg",
      isFavorite: false,
    },
    {
      name: "Moon Halo",
      singer: "茶理理 x TetraCalyx x Hanser",
      path: "./assets/songs/Moon Halo - Honkai Impact 3rd Valkyrie Theme.mp3",
      image: "./assets/img/Moon Halo.jpg",
      isFavorite: false,
    },
    {
      name: "Houkai Sekai no Utahime (Honkai World Diva)",
      singer: "Mika Kobayashi",
      path: "./assets/songs/Houkai Sekai no Utahime (Honkai World Diva, movie ver.)-- Honkai Impact 3rd.mp3",
      image: "./assets/img/Houkai Sekai no Utahime.jpg",
      isFavorite: false,
    },
    {
      name: "Dual-Ego",
      singer: "Sa Dingding",
      path: "./assets/songs/Dual-Ego Honkai Impact 3rd OSTBy Sa Dingding.mp3",
      image: "./assets/img/Dual-Ego.jpg",
      isFavorite: false,
    },
    {
      name: "Da Capo",
      singer: "车子玉Ziyu Che",
      path: "./assets/songs/Da Capo  Honkai Impact 3rd Theme Song.mp3",
      image: "./assets/img/Da Capo.jpg",
      isFavorite: false,
    },
    {
      name: "Cyberangel",
      singer: "Hanser",
      path: "./assets/songs/Cyberangel Honkai Impact 3rd OSTBy Hanser.mp3",
      image: "./assets/img/Cyberangel.webp",
      isFavorite: false,
    },
  ],
  setConfig: function (key, value) {
    this.configs[key] = value;
    localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(this.configs));
  },

  render: function () {
    const htmls = this.songs.map((song, index) => {
      return `
            <div class="song ${
              index === this.currentIndex ? "active" : ""
            } ${song.isFavorite ? "favorite" : ""}" data-index="${index}">
                <div class="thumb"
                    style="background-image: url('${song.image}')">
                </div>
                <div class="body">
                    <h3 class="title">${song.name}</h3>
                    <p class="author">${song.singer}</p>
                </div>
                <div class="option">
                    <i class="fas fa-ellipsis-h"></i>
                </div>
            </div>
        `;
    });
    playlist.innerHTML = htmls.join("");
  },
  defineProperties: function () {
    Object.defineProperty(this, "currentSong", {
      get: function () {
        return this.songs[this.currentIndex];
      },
    });
  },

  handleEvents: function () {
    const cdWidth = cd.offsetWidth;

    // Xử lý CD quay / dừng
    const cdThumbAnimate = cdThumb.animate([{ transform: "rotate(360deg)" }], {
      duration: 10000, // 10 seconds
      iterations: Infinity,
    });
    cdThumbAnimate.pause();

    // Xử lý phóng to / thu nhỏ CD
    document.onscroll = function () {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const newCdWidth = cdWidth - scrollTop;
      cd.style.width = newCdWidth > 0 ? newCdWidth + "px" : 0;
      cd.style.opacity = newCdWidth / cdWidth;
    };
    // Xử lý khi click play
    playBtn.onclick = function () {
      if (audio.paused) {
        audio.play();
      } else {
        audio.pause();
      }
    };
    // Khi song được play
    audio.onplay = function () {
      play.classList.add("playing");
      cdThumbAnimate.play();
    };
    // Khi song bị pause
    audio.onpause = function () {
      play.classList.remove("playing");
      cdThumbAnimate.pause();
    };
    // Khi tiến độ bài hát thay đổi
    audio.ontimeupdate = function () {
      if (audio.duration) {
        const progressPercent = Math.floor(
          (audio.currentTime / audio.duration) * 100
        );
        progress.value = progressPercent;
      }
    };
    // Xử lý khi tua song
    progress.oninput = function (e) {
      const seekTime = (audio.duration / 100) * e.target.value;
      audio.currentTime = seekTime;
    };
    // Khi next song
    nextBtn.onclick = function () {
      if (app.isRandom) {
        app.playRandomSong();
      } else {
        app.nextSong();
      }
      audio.play();
      app.render();
      app.scrollToActiveSong();
    };

    // Khi prev song
    prevBtn.onclick = function () {
      if (app.isRandom) {
        app.playRandomSong();
      } else {
        app.prevSong();
      }
      audio.play();
      app.render();
      app.scrollToActiveSong();
    };
    // Xử lý bật / tắt random song
    randomBtn.onclick = function () {
      app.isRandom = !app.isRandom;
      app.setConfig("isRandom", app.isRandom);
      randomBtn.classList.toggle("active", app.isRandom);
    };
    // Xử lý lặp lại một song
    repeatBtn.onclick = function () {
      app.isRepeat = !app.isRepeat;
      app.setConfig("isRepeat", app.isRepeat);
      repeatBtn.classList.toggle("active", app.isRepeat);
    };
    // Xử lý next song khi audio kết thúc
    audio.onended = function () {
      if (app.isRepeat) {
        audio.play();
      } else {
        nextBtn.click();
      }
    };
    // Lắng nghe hành vi click vào playlist
    playlist.onclick = function (e) {
      const songNode = e.target.closest(".song:not(.active)");
      const optionNode = e.target.closest(".option");

      if (songNode && !optionNode) {
        app.currentIndex = Number(songNode.dataset.index);
        app.loadCurrentSong();
        app.render();
        audio.play();
      }

      if (optionNode) {
        e.preventDefault();
        const songIndex = Number(optionNode.closest(".song").dataset.index);
        app.openOptionMenu(songIndex, optionNode);
      }
    };
  },
  openOptionMenu: function(songIndex, optionElement) {
    // Close any existing menu
    const existingMenu = $('.option-menu');
    if (existingMenu) {
      existingMenu.remove();
    }

    const menu = document.createElement('ul');
    menu.className = 'option-menu';
    const isFavorite = this.songs[songIndex].isFavorite;
    menu.innerHTML = `
      <li class="option-menu-item" data-action="favorite">
        <i class="fas fa-heart"></i>
        <span>${isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}</span>
      </li>
      <li class="option-menu-item" data-action="delete">
        <i class="fas fa-trash"></i>
        <span>Xóa</span>
      </li>
    `;

    play.appendChild(menu);

    // Position the menu
    const menuWidth = menu.offsetWidth;
    const iconRect = optionElement.getBoundingClientRect();
    const playerRect = play.getBoundingClientRect();

    let top = iconRect.bottom - playerRect.top;
    let left = iconRect.right - playerRect.left - menuWidth;

    // Prevent menu from going off-screen to the left
    if (left < 0) {
      left = iconRect.left - playerRect.left;
    }

    menu.style.top = `${top}px`;
    menu.style.left = `${left}px`;

    // Handle menu item clicks
    menu.onclick = (e) => {
      const item = e.target.closest('.option-menu-item');
      if (!item) return;

      const action = item.dataset.action;
      if (action === 'favorite') {
        this.toggleFavorite(songIndex);
      }
      if (action === 'delete') {
        this.deleteSong(songIndex);
      }
      menu.remove();
    };

    // Close menu when clicking outside
    const closeMenu = (e) => {
      const optionBtn = e.target.closest('.option');
      if (!menu.contains(e.target) && !optionBtn) {
        menu.remove();
        document.removeEventListener('click', closeMenu);
      }
    };
    setTimeout(() => document.addEventListener('click', closeMenu), 0);
  },

  toggleFavorite: function(index) {
    this.songs[index].isFavorite = !this.songs[index].isFavorite;
    this.render();
    this.setConfig('songs', this.songs);
  },

  deleteSong: function(index) {
    const wasCurrentSong = this.currentIndex === index;
    this.songs.splice(index, 1);
    this.setConfig('songs', this.songs);

    if (this.songs.length === 0) {
        heading.textContent = 'No songs in playlist';
        cdThumb.style.backgroundImage = '';
        audio.src = '';
        this.currentIndex = 0;
        play.classList.remove("playing");
    } else {
        if (index < this.currentIndex) {
            this.currentIndex--;
        }
        
        if (this.currentIndex >= this.songs.length) {
            this.currentIndex = 0;
        }

        if (wasCurrentSong) {
            this.loadCurrentSong();
            audio.play();
        }
    }
    this.render();
  },

  loadCurrentSong: function () {
    heading.textContent = this.currentSong.name;
    cdThumb.style.backgroundImage = `url('${this.currentSong.image}')`;
    audio.src = this.currentSong.path;
  },
  loadConfig: function () {
    this.isRandom = this.configs.isRandom || false;
    this.isRepeat = this.configs.isRepeat || false;
    if (this.configs.songs) {
      this.songs = this.configs.songs;
    }
  },

  nextSong: function () {
    this.currentIndex++;
    if (this.currentIndex >= this.songs.length) {
      this.currentIndex = 0;
    }
    this.loadCurrentSong();
  },
  prevSong: function () {
    this.currentIndex--;
    if (this.currentIndex < 0) {
      this.currentIndex = this.songs.length - 1;
    }
    this.loadCurrentSong();
  },
  playRandomSong: function () {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * this.songs.length);
    } while (newIndex === this.currentIndex);
    this.currentIndex = newIndex;
    this.loadCurrentSong();
  },

  scrollToActiveSong: function () {
    setTimeout(() => {
      $(".song.active").scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 300);
  },

  start: function () {
    // Gán cấu hình từ config vào ứng dụng
    this.loadConfig();
    // Định nghĩa các thuộc tính cho object
    this.defineProperties();
    // Lắng nghe / xử lý các sự kiện (DOM events)
    this.handleEvents();
    // Tải playlist đầu tiên vào UI khi chạy ứng dụng
    this.loadCurrentSong();
    // Render playlist
    this.render();
    // Hiển thị trạng thái ban đầu của button repeat & random
    randomBtn.classList.toggle("active", this.isRandom);
    repeatBtn.classList.toggle("active", this.isRepeat);
  },
};

app.start();
