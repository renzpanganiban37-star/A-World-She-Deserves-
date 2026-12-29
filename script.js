
/* ==================================
   BACKGROUND MUSIC
================================== */

const music = document.getElementById("backgroundMusic");
const musicButton = document.getElementById("musicButton");

musicButton.addEventListener("click", async () => {
  try {
    if (music.paused) {
      await music.play();
      musicButton.textContent = "♫ Pause our song";
    } else {
      music.pause();
      musicButton.textContent = "♫ Play our song";
    }
  } catch (error) {
    musicButton.textContent = "♫ Music unavailable";
    console.error("Music could not play:", error);
  }
});


/* ==================================
   NEW YEAR COUNTDOWN
================================== */

const targetDate = new Date(
  "2027-01-01T00:00:00+08:00"
).getTime();

function updateCountdown() {
  const now = Date.now();
  const difference = targetDate - now;

  const message = document.getElementById("countdown-message");

  if (difference <= 0) {
    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";

    message.textContent =
      "Happy New Year, my love! Welcome to 2027! ♡";

    return;
  }

  const days = Math.floor(
    difference / (1000 * 60 * 60 * 24)
  );

  const hours = Math.floor(
    (difference / (1000 * 60 * 60)) % 24
  );

  const minutes = Math.floor(
    (difference / (1000 * 60)) % 60
  );

  const seconds = Math.floor(
    (difference / 1000) % 60
  );

  document.getElementById("days").textContent =
    String(days).padStart(2, "0");

  document.getElementById("hours").textContent =
    String(hours).padStart(2, "0");

  document.getElementById("minutes").textContent =
    String(minutes).padStart(2, "0");

  document.getElementById("seconds").textContent =
    String(seconds).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);


/* ==================================
   PHOTO SCRAPBOOK
================================== */

const photoGrid = document.getElementById("photoGrid");

for (let i = 1; i <= 18; i++) {
  const card = document.createElement("div");
  card.className = "photo-card";

  card.innerHTML = `
    <label class="photo-frame">
      <img id="photo${i}" alt="Memory ${i}">
      <input
        type="file"
        accept="image/*"
        data-photo="${i}"
        hidden
      >
      <span class="photo-placeholder">
        ＋
        <small>Add a memory</small>
      </span>
    </label>
    <p>Our little moment ${String(i).padStart(2, "0")}</p>
  `;

  photoGrid.appendChild(card);
}

document.querySelectorAll("[data-photo]").forEach(input => {
  const number = input.dataset.photo;
  const image = document.getElementById("photo" + number);
  const frame = input.closest(".photo-frame");

  const savedPhoto = localStorage.getItem(
    "cassie-memory-" + number
  );

  if (savedPhoto) {
    image.src = savedPhoto;
    frame.classList.add("has-photo");
  }

  input.addEventListener("change", event => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please choose an image file.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const imageData = reader.result;

      image.src = imageData;
      frame.classList.add("has-photo");

      try {
        localStorage.setItem(
          "cassie-memory-" + number,
          imageData
        );
      } catch (error) {
        alert(
          "Storage is full. Try using a smaller photo."
        );

        console.error(error);
      }
    };

    reader.readAsDataURL(file);
  });
});


/* ==================================
   ROMANTIC LIVE FIREWORKS
================================== */

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let W = window.innerWidth;
let H = window.innerHeight;

let particles = [];
let rockets = [];
let lastLaunch = 0;

const colors = [
  "#FFD700",
  "#FFE8B0",
  "#F5B7B1",
  "#FFFFFF",
  "#E8C6A0",
  "#DDA0DD",
  "#FFC0CB"
];

function resizeCanvas() {
  const dpr = Math.min(
    window.devicePixelRatio || 1,
    2
  );

  W = window.innerWidth;
  H = window.innerHeight;

  canvas.width = W * dpr;
  canvas.height = H * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);


function launchRocket() {
  const color =
    colors[Math.floor(Math.random() * colors.length)];

  rockets.push({
    x: Math.random() * W,
    y: H + 10,
    targetY: H * (0.15 + Math.random() * 0.4),
    speed: 4 + Math.random() * 2,
    color: color
  });
}


function explode(x, y, color) {
  for (let i = 0; i < 65; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 4;

    particles.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: 0.012 + Math.random() * 0.012,
      color: color
    });
  }
}


function animate(time) {
  ctx.clearRect(0, 0, W, H);

  if (time - lastLaunch > 1200) {
    launchRocket();
    lastLaunch = time;
  }

  for (let i = rockets.length - 1; i >= 0; i--) {
    const rocket = rockets[i];

    rocket.y -= rocket.speed;

    ctx.beginPath();
    ctx.arc(
      rocket.x,
      rocket.y,
      2,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = rocket.color;
    ctx.fill();

    if (rocket.y <= rocket.targetY) {
      explode(
        rocket.x,
        rocket.y,
        rocket.color
      );

      rockets.splice(i, 1);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    p.x += p.vx;
    p.y += p.vy;

    p.vy += 0.025;
    p.vx *= 0.985;
    p.vy *= 0.985;

    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = p.alpha;

    ctx.beginPath();
    ctx.arc(
      p.x,
      p.y,
      2,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = p.color;
    ctx.fill();
  }

  ctx.globalAlpha = 1;

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
