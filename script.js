const music = document.getElementById("backgroundMusic");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");

musicToggle.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicLabel.textContent = "Pause our song";
      musicToggle.setAttribute("aria-label", "Pause music");
    } catch (error) {
      musicLabel.textContent = "Add music.mp3 first";
    }
  } else {
    music.pause();
    musicLabel.textContent = "Play our song";
    musicToggle.setAttribute("aria-label", "Play music");
  }
});

document.querySelectorAll(".memory-card").forEach((card, index) => {
  const input = card.querySelector('input[type="file"]');
  const slot = card.querySelector(".photo-slot");
  const img = slot.querySelector("img");
  const caption = card.querySelector("textarea");
  const storageKey = `our-2027-memory-${index}`;

  // Restore this card's photo and caption on this device.
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (saved?.photo) {
      img.src = saved.photo;
      slot.classList.add("has-image");
      slot.querySelector(".plus").hidden = true;
      slot.querySelector(".upload-label").childNodes[0].textContent =
        "Change photo";
    }
    if (saved?.caption) caption.value = saved.caption;
  } catch (error) {
    console.warn("Could not restore saved memory.", error);
  }

  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      img.src = reader.result;
      slot.classList.add("has-image");
      slot.querySelector(".plus").hidden = true;
      slot.querySelector(".upload-label").childNodes[0].textContent =
        "Change photo";
      saveCard();
    };
    reader.readAsDataURL(file);
  });

  caption.addEventListener("input", saveCard);

  function saveCard() {
    try {
      const photo = slot.classList.contains("has-image") ? img.src : "";
      localStorage.setItem(
        storageKey,
        JSON.stringify({ photo, caption: caption.value })
      );
    } catch (error) {
      alert("Your browser storage is full. Try using a smaller photo.");
    }
  }
});

/* ROMANTIC LIVE FIREWORKS */
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let W, H;
let particles = [];
let rockets = [];
let lastLaunch = 0;

const colors = [
  "#FFD700",
  "#FFE8B0",
  "#F5B7B1",
  "#FFFFFF",
  "#E8C6A0",
  "#DDA0DD"
];

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;

  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchRocket() {
  rockets.push({
    x: Math.random() * W,
    y: H + 10,
    targetY: H * (0.18 + Math.random() * 0.42),
    speed: 5 + Math.random() * 2,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function explode(x, y, color) {
  const count = 45 + Math.floor(Math.random() * 35);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 4;

    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: 0.009 + Math.random() * 0.012,
      color
    });
  }
}

function animate(time) {
  ctx.clearRect(0, 0, W, H);

  // Launch fireworks at random intervals
  if (time - lastLaunch > 900 + Math.random() * 1000) {
    launchRocket();
    lastLaunch = time;
  }

  // Animate rockets
  rockets.forEach((rocket, index) => {
    rocket.y -= rocket.speed;

    ctx.beginPath();
    ctx.arc(rocket.x, rocket.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = rocket.color;
    ctx.fill();

    if (rocket.y <= rocket.targetY) {
      explode(rocket.x, rocket.y, rocket.color);
      rockets.splice(index, 1);
    }
  });

  // Animate explosion particles
  particles.forEach((p, index) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.025;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      particles.splice(index, 1);
      return;
    }

    ctx.globalAlpha = p.alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  });

  ctx.globalAlpha = 1;
  requestAnimationFrame(animate);
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  requestAnimationFrame(animate);
}
