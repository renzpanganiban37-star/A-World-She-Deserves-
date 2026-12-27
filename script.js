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
