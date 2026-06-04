// ----------------------------------------------------
// REGISTRATION FORM & IMAGE COMPRESSION LOGIC
// ----------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  // Apply visual configurations dynamically
  applyHomeSettings();

  const regForm = document.getElementById("regForm");
  if (!regForm) return;

  regForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const fileInput = document.getElementById("bukti");
    const file = fileInput.files[0];

    // Show Loading Modal
    document.getElementById("loadingModal").classList.remove("hidden");

    if (file) {
      const reader = new FileReader();
      reader.onload = function (event) {
        const img = new Image();
        img.onload = function () {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          // Max 800px width/height to save localstorage quota
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);

          // Convert back to base64 at 70% JPEG quality
          const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);

          // Add a natural loading delay
          setTimeout(() => {
            simpanPendaftaran(compressedBase64);
          }, 600);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    } else {
      setTimeout(() => {
        simpanPendaftaran("");
      }, 600);
    }
  });
});

function simpanPendaftaran(imageString) {
  const newData = {
    id: Date.now(),
    instalasi: document.getElementById("instalasi").value,
    ketua: document.getElementById("ketua").value,
    tim: document.getElementById("tim").value,
    wa: document.getElementById("wa").value,
    idGame: document.getElementById("id_game").value,
    bukti: imageString,
    tanggalDaftar: new Date().toLocaleString("id-ID"),
  };

  let existingData =
    JSON.parse(localStorage.getItem("mlbb_registrations")) || [];
  existingData.push(newData);

  try {
    localStorage.setItem(
      "mlbb_registrations",
      JSON.stringify(existingData),
    );

    // Success! Hide loading and show success dialog
    document.getElementById("loadingModal").classList.add("hidden");
    document.getElementById("successModal").classList.remove("hidden");
    document.getElementById("regForm").reset();

  } catch (e) {
    // Catch quota exceeded errors (localstorage full)
    document.getElementById("loadingModal").classList.add("hidden");
    showCustomAlert(
      "Gagal Menyimpan",
      "Penyimpanan browser penuh atau file gambar Anda terlalu besar. Silakan bersihkan histori/cache atau coba gunakan gambar bukti transfer yang lebih kecil.",
      "error",
    );
  }
}

// Dynamically updates elements based on admin-defined configurations
function applyHomeSettings() {
  const settings = getSettings();

  // 1. Textual content updates
  const elPenyelenggara = document.getElementById("hero-penyelenggara");
  if (elPenyelenggara) elPenyelenggara.innerText = settings.penyelenggara;

  const elEventSub = document.getElementById("hero-event-sub");
  if (elEventSub) elEventSub.innerText = settings.eventSub;

  const elTitle = document.getElementById("hero-title");
  if (elTitle) {
    const words = settings.namaTurnamen.split(" ");
    if (words.length > 1) {
      const lastWord = words.pop();
      elTitle.innerHTML = `${words.join(" ")} <span class="text-yellow-500 drop-shadow-sm">${lastWord}</span>`;
    } else {
      elTitle.innerText = settings.namaTurnamen;
    }
  }

  const elDesc = document.getElementById("hero-desc");
  if (elDesc) elDesc.innerText = settings.deskripsi;

  const elBiaya = document.getElementById("display-biaya");
  if (elBiaya) elBiaya.innerText = `Rp ${settings.biayaPendaftaran}`;

  // 2. Poster Image update
  const elPoster = document.getElementById("hero-poster");
  if (elPoster && settings.posterImg) {
    elPoster.src = settings.posterImg;
  }

  // 3. Form Visibility & Closed Banner State
  const formSection = document.getElementById("form");
  const closedSection = document.getElementById("registration-closed-state");

  if (formSection && closedSection) {
    if (settings.statusPendaftaran === "tutup") {
      formSection.classList.add("hidden");
      closedSection.classList.remove("hidden");
    } else {
      formSection.classList.remove("hidden");
      closedSection.classList.add("hidden");
    }
  }
}
