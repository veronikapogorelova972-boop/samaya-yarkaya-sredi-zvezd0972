const data = window.SITE_DATA || {};
const $ = (selector) => document.querySelector(selector);

// Mobile navigation
const menuToggle = $("#menuToggle");
const mainNav = $("#mainNav");
menuToggle.addEventListener("click", () => {
  const opened = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(opened));
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

// Profile portrait
if (data.profilePhoto) {
  const profile = $("#profilePhoto");
  profile.innerHTML = `<img src="${data.profilePhoto}" alt="Юля" onerror="this.remove()">`;
}

// Constellation interaction
const traitTitle = $("#traitTitle");
const traitText = $("#traitText");
const traitIcon = $("#traitIcon");
const traitCounter = $("#traitCounter");
const starButtons = [...document.querySelectorAll(".constellation-star")];
function showTrait(id) {
  const index = data.traits.findIndex(item => item.id === id);
  const trait = data.traits[index];
  if (!trait) return;
  starButtons.forEach(button => button.classList.toggle("active", button.dataset.trait === id));
  traitTitle.textContent = trait.title;
  traitText.textContent = trait.text;
  traitIcon.textContent = trait.icon;
  traitCounter.textContent = `${String(index + 1).padStart(2,"0")} / ${String(data.traits.length).padStart(2,"0")}`;
}
starButtons.forEach(button => button.addEventListener("click", () => showTrait(button.dataset.trait)));
if (data.traits.length) showTrait(data.traits[0].id);
// Constellation star reveal

// Constellation star reveal
const constellationSection = document.querySelector("#constellation");

const mainStars = document.querySelectorAll(
  ".constellation-star[data-trait]"
);

const decorativeStars = document.querySelectorAll(
  ".constellation-star.decorative-star"
);

if (constellationSection) {
  const constellationObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      // 1. Основные звёзды появляются по очереди
      mainStars.forEach((star, index) => {
        setTimeout(() => {
          star.classList.add("visible");
        }, index * 500);
      });

      // 2. Декоративные звёзды появляются вместе
      setTimeout(() => {
        decorativeStars.forEach(star => {
          star.classList.add("visible");
        });
      }, mainStars.length * 500 + 200);

      // 3. Камера приближает созвездие
      setTimeout(() => {
        constellationSection.classList.add("camera-zoom");
      }, mainStars.length * 500 + 900);

      // 4. Появляются линии
      setTimeout(() => {
        constellationSection.classList.add("lines-visible");
      }, mainStars.length * 500 + 2200);

      // 5. Появляется карточка
      setTimeout(() => {
        constellationSection.classList.add("card-visible");
      }, mainStars.length * 500 + 3800);

      constellationObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.2
  });

  constellationObserver.observe(constellationSection);
}
// Association cards and the split-open detail scene
const essenceGrid = $("#essenceGrid");
let activeAssociationAudio = null;

function makeVinyl(className = "vinyl-record") {
  const vinyl = document.createElement("div");
  vinyl.className = className;
  const label = document.createElement("div");
  label.className = "vinyl-label";
  const labelTop = document.createElement("span");
  labelTop.textContent = "J.T.  /  TIMBALAND";
  const labelTitle = document.createElement("strong");
  labelTitle.textContent = "SEXYBACK";
  const labelBottom = document.createElement("small");
  labelBottom.textContent = "2006 · THE FUTURE SEX / LOVE SOUNDS";
  label.append(labelTop, labelTitle, labelBottom);
  vinyl.appendChild(label);
  return vinyl;
}

function openAssociation(item) {
  const modal = document.createElement("div");
  modal.className = "association-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", `${item.category}: ${item.title}`);

  const dialog = document.createElement("article");
  dialog.className = "association-dialog";
  const visual = document.createElement("div");
  visual.className = `association-visual${item.kind === "music" ? " association-visual-music" : ""}`;
  if (item.kind === "music") {
    visual.appendChild(makeVinyl("vinyl-record vinyl-record-large"));
    const visualCaption = document.createElement("span");
    visualCaption.className = "vinyl-caption";
    visualCaption.textContent = "SIDE A  ·  THE SOUND OF HER";
    visual.appendChild(visualCaption);
  } else {
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.title;
    image.loading = "eager";
    visual.appendChild(image);
  }

  const content = document.createElement("div");
  content.className = "association-content";
  const closeButton = document.createElement("button");
  closeButton.className = "association-close";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Закрыть");
  closeButton.textContent = "×";
  const category = document.createElement("small");
  category.textContent = item.category;
  const title = document.createElement("h3");
  title.textContent = item.title;
  const description = document.createElement("p");
  description.className = "association-description";
  description.textContent = item.description;
  const detail = document.createElement("p");
  detail.className = "association-detail";
  detail.textContent = item.detail;
  content.append(closeButton, category, title);
  if (item.kind === "music") {
    const artist = document.createElement("p");
    artist.className = "association-artist";
    artist.textContent = item.artist;
    content.append(artist);
  }
  let musicTextStage = null;
  if (item.kind === "music") {
    musicTextStage = document.createElement("div");
    musicTextStage.className = "music-text-stage";
    musicTextStage.append(description, detail);
    content.append(musicTextStage);
  } else {
    content.append(description, detail);
  }

  if (item.kind === "music") {
    // One media element is deliberately reused for both tracks. This keeps
    // the browser's user-activation permission and avoids a spurious
    // "Continue" prompt when the second side starts.
    const player = new Audio("audio/sexyback.mp3");
    player.preload = "auto";
    player.volume = 0;

    const playButton = document.createElement("button");
    playButton.type = "button";
    playButton.className = "record-play";
    playButton.textContent = "▶  Запустить музыкальную историю";
    const status = document.createElement("p");
    status.className = "music-note music-status";
    status.textContent = "На стороне A — SexyBack. Дослушай до конца: там будет сюрприз.";
    const transition = document.createElement("p");
    transition.className = "music-transition";
    transition.textContent = "Ладно, хватит эстетики. Теперь настоящая классика.";
    transition.hidden = true;
    const secondTrackInfo = document.createElement("div");
    secondTrackInfo.className = "second-track-info";
    secondTrackInfo.hidden = true;
    secondTrackInfo.innerHTML = '<span class="track-side-label">SIDE B · СЮРПРИЗ</span><h4>XXL</h4><p class="track-performer">5opka, MellSher</p><p class="track-extra">Трек из альбома <em>SUPER PUPER NOVA</em> · 2025</p>';

    const vinyl = visual.querySelector(".vinyl-record-large");
    let vinylMotion = null;
    const startVinylMotion = () => {
      if (vinylMotion) return;
      vinylMotion = vinyl.animate(
        [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
        { duration: 7000, iterations: Infinity, easing: "linear" }
      );
    };
    const stopVinylMotion = () => {
      if (vinylMotion) vinylMotion.cancel();
      vinylMotion = null;
    };
    let stage = "ready";
    let transitionTimer = null;
    let fadeFrame = null;
    let closing = false;
    let segmentStart = 97;
    let segmentEnd = 147;
    let fadeInEnd = 99.5;
    let fadeOutStart = 144.6;

    const setVinylPlaying = (surprise = false) => {
      // Rotation is an independent, persistent animation: swapping audio
      // sources cannot reset or freeze the record at the track boundary.
      startVinylMotion();
      vinyl.classList.add("vinyl-playing");
      vinyl.classList.remove("vinyl-slowing");
      vinyl.classList.toggle("vinyl-surprise", surprise);
      if (vinylMotion) vinylMotion.playbackRate = surprise ? 1.12 : 1;
    };

    const stopFadeLoop = () => {
      if (fadeFrame !== null) cancelAnimationFrame(fadeFrame);
      fadeFrame = null;
    };

    // Updating volume on every animation frame makes the fades genuinely
    // gradual; timeupdate alone is too infrequent on many browsers.
    const runVolumeFade = () => {
      stopFadeLoop();
      const update = () => {
        if (closing || player.paused || (stage !== "first" && stage !== "second")) return;
        const t = player.currentTime;
        if (t < fadeInEnd) {
          player.volume = Math.max(0, Math.min(1, (t - segmentStart) / (fadeInEnd - segmentStart)));
        } else if (t >= fadeOutStart) {
          player.volume = Math.max(0, Math.min(1, (segmentEnd - t) / (segmentEnd - fadeOutStart)));
        } else {
          player.volume = 1;
        }
        fadeFrame = requestAnimationFrame(update);
      };
      fadeFrame = requestAnimationFrame(update);
    };

    const playSecond = () => {
      if (closing) return;
      stage = "second";
      description.hidden = true;
      detail.hidden = true;
      transition.hidden = false;
      secondTrackInfo.hidden = false;
      musicTextStage.classList.add("is-side-b");
      status.textContent = "SIDE B  ·  Вот теперь пошло веселье.";
      segmentStart = 50;
      segmentEnd = 88;
      fadeInEnd = 52.5;
      fadeOutStart = 85.6;
      player.pause();
      // Keep the vinyl animation alive while the single audio element changes source.
      player.src = "audio/xxl.mp3";
      player.load();
      player.addEventListener("loadedmetadata", async function startSideB() {
        player.removeEventListener("loadedmetadata", startSideB);
        if (closing) return;
        player.currentTime = segmentStart;
        player.volume = 0;
        setVinylPlaying(true);
        try {
          await player.play();
          playButton.textContent = "Ⅱ  Пауза";
          runVolumeFade();
        } catch {
          // Keep the record turning and offer a deliberate retry only if the
          // browser actually blocks playback; do not show a false Continue state.
          status.textContent = "Браузер не разрешил автоматический запуск второй стороны. Нажми кнопку, чтобы продолжить.";
          stage = "blocked";
          playButton.textContent = "▶  Запустить вторую сторону";
        }
      }, { once: true });
    };

    const finish = () => {
      stopFadeLoop();
      player.pause();
      player.volume = 0;
      stopVinylMotion();
      vinyl.classList.remove("vinyl-playing", "vinyl-slowing", "vinyl-surprise");
      stage = "done";
      activeAssociationAudio = null;
      status.textContent = "Конец записи. Но эту сторону можно послушать ещё раз.";
      playButton.textContent = "↻  Прослушать ещё раз";
    };

    player.addEventListener("timeupdate", () => {
      if (stage !== "first" && stage !== "second") return;
      if (player.currentTime >= fadeOutStart && !vinyl.classList.contains("vinyl-slowing")) {
        vinyl.classList.add("vinyl-slowing");
        vinyl.style.setProperty("--vinyl-speed", "18s");
      }
      if (player.currentTime >= segmentEnd) {
        if (stage === "first") {
          stopFadeLoop();
          player.pause();
          player.volume = 0;
          stage = "interlude";
          status.textContent = "Смена стороны…";
          // The record's independent animation continues uninterrupted through the pause.
          transitionTimer = window.setTimeout(playSecond, 900);
        } else {
          finish();
        }
      }
    });

    const startFirst = async () => {
      if (transitionTimer) window.clearTimeout(transitionTimer);
      stopFadeLoop();
      stage = "first";
      description.hidden = false;
      detail.hidden = false;
      transition.hidden = true;
      secondTrackInfo.hidden = true;
      musicTextStage.classList.remove("is-side-b");
      status.textContent = "SIDE A  ·  SexyBack";
      segmentStart = 97;
      segmentEnd = 147;
      fadeInEnd = 99.5;
      fadeOutStart = 144.6;
      player.pause();
      player.src = "audio/sexyback.mp3";
      player.load();
      const begin = async () => {
        player.removeEventListener("loadedmetadata", begin);
        if (closing) return;
        player.currentTime = segmentStart;
        player.volume = 0;
        setVinylPlaying(false);
        activeAssociationAudio = player;
        try {
          await player.play();
          playButton.textContent = "Ⅱ  Пауза";
          runVolumeFade();
        } catch {
          stage = "ready";
          status.textContent = "Не удалось запустить аудио. Нажми кнопку ещё раз.";
          playButton.textContent = "▶  Запустить музыкальную историю";
          vinyl.classList.remove("vinyl-playing");
        }
      };
      if (player.readyState >= 1) await begin();
      else player.addEventListener("loadedmetadata", begin, { once: true });
    };

    playButton.addEventListener("click", async () => {
      if (stage === "ready" || stage === "done") {
        await startFirst();
        return;
      }
      if (stage === "blocked") {
        // Retry the second side in the same already-authorized media element.
        stage = "second";
        player.currentTime = segmentStart;
        player.volume = 0;
        try {
          await player.play();
          playButton.textContent = "Ⅱ  Пауза";
          runVolumeFade();
        } catch { status.textContent = "Не удалось запустить вторую сторону. Попробуй ещё раз."; }
        return;
      }
      if (stage === "interlude") return;
      if (player.paused) {
        try {
          await player.play();
          setVinylPlaying(stage === "second");
          playButton.textContent = "Ⅱ  Пауза";
          runVolumeFade();
        } catch { status.textContent = "Не удалось продолжить воспроизведение."; }
      } else {
        player.pause();
        stopFadeLoop();
        vinyl.classList.remove("vinyl-playing");
        stopVinylMotion();
        playButton.textContent = "▶  Продолжить";
      }
    });

    musicTextStage.append(transition, secondTrackInfo);
    content.append(playButton, status);
    modal._stopMusic = () => {
      closing = true;
      stopFadeLoop();
      if (transitionTimer) window.clearTimeout(transitionTimer);
      player.pause();
      player.currentTime = 0;
      player.volume = 0;
      stopVinylMotion();
      vinyl.classList.remove("vinyl-playing", "vinyl-slowing", "vinyl-surprise");
      if (activeAssociationAudio === player) activeAssociationAudio = null;
    };
  }

  dialog.append(visual, content);
  modal.appendChild(dialog);
  document.body.appendChild(modal);
  document.body.style.overflow = "hidden";
  requestAnimationFrame(() => modal.classList.add("is-open"));

  const close = () => {
    if (modal._stopMusic) modal._stopMusic();
    if (activeAssociationAudio) { activeAssociationAudio.pause(); activeAssociationAudio = null; }
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
    window.setTimeout(() => modal.remove(), 450);
    document.removeEventListener("keydown", onKeydown);
  };
  const onKeydown = event => { if (event.key === "Escape") close(); };
  closeButton.addEventListener("click", close);
  modal.addEventListener("click", event => { if (event.target === modal) close(); });
  document.addEventListener("keydown", onKeydown);
  closeButton.focus();
}

data.associations.forEach(item => {
  const card = document.createElement("button");
  card.className = `essence-card${item.kind === "music" ? " essence-card-music" : ""}`;
  card.type = "button";
  card.setAttribute("aria-label", `Открыть ассоциацию: ${item.title}`);

  if (item.kind === "music") {
    const musicBackdrop = document.createElement("span");
    musicBackdrop.className = "essence-music-backdrop";
    const record = makeVinyl("vinyl-record vinyl-record-card");
    musicBackdrop.appendChild(record);
    card.appendChild(musicBackdrop);
  } else {
    const image = document.createElement("img");
    image.className = "essence-image";
    image.src = item.image;
    image.alt = "";
    image.loading = "lazy";
    image.onerror = () => image.remove();
    card.appendChild(image);
  }

  const shade = document.createElement("span");
  shade.className = "essence-shade";
  const meta = document.createElement("small");
  meta.textContent = item.category;
  const title = document.createElement("strong");
  title.textContent = item.title;
  const description = document.createElement("span");
  description.className = "essence-description";
  description.textContent = item.kind === "music" ? item.artist : item.description;
  const more = document.createElement("span");
  more.className = "essence-more";
  more.textContent = "↗";
  card.append(shade, meta, title, description, more);
  card.addEventListener("click", () => openAssociation(item));
  essenceGrid.appendChild(card);
});

// Memory gallery
const memoryGrid = $("#memoryGrid");
const validMemories = data.memories || [];
validMemories.forEach((item, index) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "memory-card";
  card.innerHTML = `<div class="memory-image"><span>✧</span></div><p></p>`;
  const image = document.createElement("img");
  image.src = item.image;
  image.alt = item.caption || `Фотография ${index + 1}`;
  image.loading = "lazy";
  image.onerror = () => image.remove();
  card.querySelector(".memory-image").appendChild(image);
  card.querySelector("p").textContent = item.caption || "";
  card.addEventListener("click", () => openPhoto(index));
  memoryGrid.appendChild(card);
});

const photoModal = $("#photoModal");
const modalImage = $("#modalImage");
const modalCaption = $("#modalCaption");
let currentPhoto = 0;
function openPhoto(index) {
  currentPhoto = index;
  renderPhoto();
  photoModal.classList.add("open");
  photoModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function renderPhoto() {
  const item = validMemories[currentPhoto];
  modalImage.src = item.image;
  modalImage.alt = item.caption || "";
  modalCaption.textContent = item.caption || "";
}
function closePhoto() {
  photoModal.classList.remove("open");
  photoModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
$("#modalClose").addEventListener("click", closePhoto);
$("#modalPrev").addEventListener("click", () => { currentPhoto = (currentPhoto - 1 + validMemories.length) % validMemories.length; renderPhoto(); });
$("#modalNext").addEventListener("click", () => { currentPhoto = (currentPhoto + 1) % validMemories.length; renderPhoto(); });
photoModal.addEventListener("click", event => { if (event.target === photoModal) closePhoto(); });
document.addEventListener("keydown", event => {
  if (!photoModal.classList.contains("open")) return;
  if (event.key === "Escape") closePhoto();
  if (event.key === "ArrowLeft") $("#modalPrev").click();
  if (event.key === "ArrowRight") $("#modalNext").click();
});

// Snow is confined to the winter section only
const snowLayer = $("#snowLayer");
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  for (let i = 0; i < 38; i++) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.setProperty("--drift", `${Math.random() * 90 - 45}px`);
    flake.style.animationDuration = `${7 + Math.random() * 9}s`;
    flake.style.animationDelay = `${-Math.random() * 15}s`;
    flake.style.opacity = `${.25 + Math.random() * .65}`;
    flake.style.transform = `scale(${.5 + Math.random() * 1.2})`;
    snowLayer.appendChild(flake);
  }
}

// Letter
$("#letterText").textContent = data.letter || "";
$("#openLetter").addEventListener("click", () => {
  const paper = $("#letterPaper");
  const isOpen = !paper.hidden;
  paper.hidden = isOpen;
  $("#openLetter").setAttribute("aria-expanded", String(!isOpen));
  $("#openLetter .envelope-label").textContent = isOpen ? "Открыть письмо" : "Закрыть письмо";
  if (!isOpen) paper.scrollIntoView({ behavior: "smooth", block: "center" });
});

// A quiet star field on the opening screen (kept separate from the winter snow)
const heroStarfield = $("#heroStarfield");
if (heroStarfield && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const starCount = window.innerWidth < 600 ? 48 : 82;
  for (let i = 0; i < starCount; i++) {
    const star = document.createElement("span");
    const size = Math.random() > .93 ? 3.2 : (Math.random() > .7 ? 2 : 1.25);
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.setProperty("--star-size", `${size}px`);
    star.style.setProperty("--star-opacity", `${.28 + Math.random() * .5}`);
    star.style.setProperty("--twinkle-time", `${3 + Math.random() * 5}s`);
    star.style.setProperty("--twinkle-delay", `${-Math.random() * 7}s`);
    if (size > 3) star.classList.add("large");
    heroStarfield.appendChild(star);
  }
}

// Определяем направление прокрутки

let lastScrollY = window.scrollY;
let scrollDirection = "down";

window.addEventListener("scroll", () => {
    const currentY = window.scrollY;

    if (Math.abs(currentY - lastScrollY) > 2) {
        scrollDirection =
            currentY > lastScrollY ? "down" : "up";

        lastScrollY = currentY;
    }
}, { passive: true });
// Выбираем элементы для анимации
const revealTargets = document.querySelectorAll(
    ".section-heading, .profile-photo, .profile-info, .constellation, .essence-card, .winter-content, .memory-card, .trio-card, .envelope, .gallery-hint"
);
revealTargets.forEach((element, index) => {
    element.classList.add("reveal-on-scroll");
    element.style.setProperty(
        "--reveal-delay",
        `${(index % 4) * 85}ms`
    );
});
// Следим за появлением элементов на экране
const revealObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {
        const element = entry.target;

        if (entry.isIntersecting) {

            // Убираем старое направление

            element.classList.remove(
                "reveal-to-top",
                "reveal-to-bottom"
            );

            // Выбираем направление появления
            element.classList.toggle(
                "reveal-from-bottom",
                scrollDirection === "down"
            );
            element.classList.toggle(
                "reveal-from-top",
                scrollDirection === "up"
            );
            element.classList.add("is-visible");
        } else {
            // Выбираем направление исчезновения
            element.classList.remove(
                "reveal-from-bottom",
                "reveal-from-top"
            );

            element.classList.toggle(
                "reveal-to-top",
                scrollDirection === "down"
            );
            element.classList.toggle(
                "reveal-to-bottom",
                scrollDirection === "up"
            );
            element.classList.remove("is-visible");
        }
    });

}, {
    threshold: 0.06,
    rootMargin: "0px 0px -8% 0px"
});
// Запускаем наблюдение
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealTargets.forEach(element => {
        element.classList.add("is-visible");
    });
} else {
    revealTargets.forEach(element => {
        revealObserver.observe(element);
    });
}
