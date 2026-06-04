// ----------------------------------------------------
// SHARED UTILITIES & STATE DEFINITION
// ----------------------------------------------------
const KATA_SANDI_ADMIN = "adminstti";
let confirmCallback = null;

// Default visual and behavioral settings
const DEFAULT_SETTINGS = {
  statusPendaftaran: "buka", // "buka" or "tutup"
  biayaPendaftaran: "100.000",
  namaTurnamen: "MLBB TOURNAMENT",
  penyelenggara: "STTI Sony Sugema",
  eventSub: "Turnamen Mobile Legends",
  deskripsi: "Daftarkan tim terbaikmu sekarang dan bertandinglah untuk memperebutkan total hadiah jutaan rupiah plus beasiswa eksklusif, piala bergilir, dan sertifikat resmi! Jadilah legenda baru di event esports resmi kampus",
  linkWaGroup: "https://chat.whatsapp.com/LmIuCpBOuh8KJXKkogABpx",
  posterImg: "posterml.png"
};

// Retrieve settings from localStorage or fallback to defaults
function getSettings() {
  const saved = localStorage.getItem("mlbb_settings");
  if (saved) {
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  }
  return DEFAULT_SETTINGS;
}

// Inject Modals programmatically to keep individual HTML pages neat and boilerplate-free
function injectSharedModals() {
  if (document.getElementById("shared-modals-container")) return;

  const settings = getSettings();
  const container = document.createElement("div");
  container.id = "shared-modals-container";
  container.innerHTML = `
    <!-- Loading Modal -->
    <div
      id="loadingModal"
      class="hidden fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/80 backdrop-blur-md px-4 fade-in"
    >
      <div class="text-center space-y-4">
        <div
          class="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto"
        ></div>
        <h3 class="text-xl font-bold text-white tracking-widest animate-pulse">
          Menyambungkan ke Server...
        </h3>
      </div>
    </div>

    <!-- Custom Alert Modal -->
    <div
      id="customAlertModal"
      class="hidden fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm fade-in px-4"
    >
      <div
        class="bg-white p-8 rounded-3xl shadow-xl max-w-sm w-full text-center"
      >
        <div
          id="alertIcon"
          class="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-black"
        >
          !
        </div>
        <h3 id="alertTitle" class="text-2xl font-bold text-blue-900 mb-2">
          Pemberitahuan
        </h3>
        <p id="alertMessage" class="text-slate-600 mb-6 text-sm">
          Pesan alert disini.
        </p>
        <button
          onclick="closeCustomAlert()"
          class="w-full bg-blue-900 text-white rounded-xl py-3 font-bold hover:bg-blue-800 transition shadow-lg shadow-blue-900/20"
        >
          MENGERTI
        </button>
      </div>
    </div>

    <!-- Custom Confirm Modal -->
    <div
      id="customConfirmModal"
      class="hidden fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm fade-in px-4"
    >
      <div
        class="bg-white p-8 rounded-3xl shadow-xl max-w-sm w-full text-center"
      >
        <div
          class="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-black"
        >
          ?
        </div>
        <h3 id="confirmTitle" class="text-2xl font-bold text-blue-900 mb-2">
          Konfirmasi
        </h3>
        <p id="confirmMessage" class="text-slate-600 mb-6 text-sm">
          Pesan konfirmasi disini.
        </p>
        <div class="flex gap-3">
          <button
            onclick="closeCustomConfirm()"
            class="flex-1 bg-slate-100 text-slate-600 rounded-xl py-3 font-bold hover:bg-slate-200 transition"
          >
            Batal
          </button>
          <button
            id="btnConfirmAction"
            class="flex-1 bg-red-500 text-white rounded-xl py-3 font-bold hover:bg-red-600 transition shadow-lg shadow-red-500/30"
          >
            Ya, Lanjutkan
          </button>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <div
      id="successModal"
      class="hidden fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm fade-in px-4"
    >
      <div
        class="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center border-t-[8px] border-t-green-500"
      >
        <div
          class="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl font-black shadow-sm"
        >
          ✓
        </div>
        <h3 class="text-2xl font-black text-blue-900 mb-2">
          Pendaftaran Berhasil!
        </h3>
        <p class="text-slate-600 mb-6 text-sm leading-relaxed">
          Data tim kamu telah berhasil dikirim ke server panitia. <br />
          <strong>Wajib bergabung</strong> ke Grup WhatsApp untuk instruksi
          teknis dan jadwal tanding.
        </p>
        <div class="flex flex-col gap-3">
          <a
            href="${settings.linkWaGroup}"
            target="_blank"
            class="w-full bg-green-500 text-white rounded-xl py-4 font-bold hover:bg-green-600 transition shadow-lg shadow-green-500/30 flex justify-center items-center gap-2 text-lg"
          >
            <svg
              class="w-6 h-6"
              fill="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12.031 21c-1.566 0-3.08-.421-4.407-1.22l-.316-.188-3.276.858.874-3.195-.205-.326A8.905 8.905 0 0 1 3.125 12c0-4.945 4.022-8.975 8.95-8.975 2.399 0 4.654.935 6.347 2.632A8.91 8.91 0 0 1 21 12.012c0 4.948-4.022 8.988-8.969 8.988zm-5.748-2.613c1.157.685 2.457 1.045 3.793 1.045 4.093 0 7.426-3.344 7.426-7.436a7.406 7.406 0 0 0-2.185-5.267A7.382 7.382 0 0 0 10.057 4.54C5.965 4.54 2.633 7.884 2.633 11.975c0 1.341.353 2.651 1.026 3.824l-1.034 3.784 3.864-1.018l-.206-.178zm7.502-4.004c-.347-.174-2.052-1.014-2.37-1.132-.317-.117-.549-.174-.781.174-.231.348-.897 1.131-1.099 1.364-.202.232-.405.261-.752.087-.347-.174-1.465-.541-2.793-1.728-.188-.168-.358-.352-.51-.55-.152-.198-.328-.507-.386-.622-.058-.115.01-.227.1-.341.055-.069.117-.145.174-.216.059-.074.103-.146.16-.245.058-.098.029-.184-.001-.273-.028-.087-.781-1.882-1.07-2.576-.282-.676-.569-.584-.781-.595l-.666-.011c-.231 0-.607.087-.925.435s-1.215 1.189-1.215 2.9c0 1.71 1.244 3.362 1.417 3.593.174.232 2.45 3.743 5.938 5.25.832.359 1.482.573 1.989.734.835.266 1.597.228 2.196.138.67-.101 2.052-.839 2.34-1.65.289-.811.289-1.505.202-1.65-.087-.145-.317-.231-.664-.405z"
              />
            </svg>
            GABUNG GRUP WA
          </a>
          <button
            onclick="closeSuccessModal()"
            class="w-full bg-slate-100 text-slate-600 rounded-xl py-3 font-semibold hover:bg-slate-200 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>

    <!-- Spin Modal -->
    <div
      id="spinModal"
      class="hidden fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/80 backdrop-blur-md px-4"
    >
      <div class="text-center space-y-4">
        <div class="inline-block animate-spin text-yellow-400 text-6xl">🎲</div>
        <h3
          class="text-2xl font-black text-white tracking-widest uppercase animate-pulse"
        >
          Sistem Sedang Mengacak...
        </h3>
      </div>
    </div>
  `;

  document.body.appendChild(container);

  // Hook confirm button event
  document.getElementById("btnConfirmAction").addEventListener("click", () => {
    if (confirmCallback) confirmCallback();
    closeCustomConfirm();
  });
}

// ----------------------------------------------------
// ALERTS & CONFIRM IMPLEMENTATIONS
// ----------------------------------------------------
function showCustomAlert(title, message, type = "info") {
  injectSharedModals();

  document.getElementById("alertTitle").innerText = title;
  document.getElementById("alertMessage").innerText = message;

  const icon = document.getElementById("alertIcon");
  if (type === "warning" || type === "error") {
    icon.className =
      "w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-black";
    icon.innerText = "!";
  } else if (type === "success") {
    icon.className =
      "w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-black";
    icon.innerText = "✓";
  } else {
    icon.className =
      "w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-black";
    icon.innerText = "!";
  }

  document.getElementById("customAlertModal").classList.remove("hidden");
}

function closeCustomAlert() {
  document.getElementById("customAlertModal").classList.add("hidden");
}

function showCustomConfirm(title, message, callback) {
  injectSharedModals();

  document.getElementById("confirmTitle").innerText = title;
  document.getElementById("confirmMessage").innerText = message;
  confirmCallback = callback;
  document.getElementById("customConfirmModal").classList.remove("hidden");
}

function closeCustomConfirm() {
  document.getElementById("customConfirmModal").classList.add("hidden");
  confirmCallback = null;
}

function closeSuccessModal() {
  document.getElementById("successModal").classList.add("hidden");
}

// ----------------------------------------------------
// NAVBAR ACTIVE HIGHLIGHT LOGIC
// ----------------------------------------------------
function highlightActiveNav() {
  const path = window.location.pathname;
  const page = path.split("/").pop();

  let activeId = "btn-home"; // Default to home
  if (page === "bagan.html") {
    activeId = "btn-bracket";
  } else if (page === "pengumuman.html") {
    activeId = "btn-juara";
  } else if (page === "admin.html") {
    activeId = "btn-admin";
  }

  const activeBtn = document.getElementById(activeId);
  if (activeBtn) {
    activeBtn.classList.remove("text-slate-500", "hover:bg-slate-100", "hover:text-blue-900");
    activeBtn.classList.add("bg-blue-900", "text-white", "shadow-md");
  }
}

// Dynamically check admin session and inject Admin Panel link into navbar if active
function checkAndInjectAdminLink() {
  const isAdmin = sessionStorage.getItem("adminSesiAktif") === "true";
  if (!isAdmin) return;

  const navContainer = document.querySelector("nav div.flex");
  if (navContainer) {
    if (!document.getElementById("btn-admin")) {
      const adminLink = document.createElement("a");
      adminLink.href = "admin.html";
      adminLink.id = "btn-admin";
      adminLink.className = "px-5 py-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-blue-900 text-sm font-semibold transition whitespace-nowrap";
      adminLink.innerText = "Admin Panel";
      navContainer.appendChild(adminLink);
    }
  }
}

// Initialize components on page load
document.addEventListener("DOMContentLoaded", () => {
  checkAndInjectAdminLink();
  injectSharedModals();
  highlightActiveNav();
});
