// ----------------------------------------------------
// ADMIN DASHBOARD ACTIONS, SESI LOGIN, & CRUD
// ----------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  cekStatusLoginAdmin();

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const passField = document.getElementById("adminPassword");
      const errField = document.getElementById("loginError");

      if (passField.value === KATA_SANDI_ADMIN) {
        sessionStorage.setItem("adminSesiAktif", "true");
        passField.value = "";
        if (errField) errField.classList.add("hidden");
        cekStatusLoginAdmin();
      } else {
        if (errField) errField.classList.remove("hidden");
      }
    });
  }

  const editForm = document.getElementById("editForm");
  if (editForm) {
    editForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const id = parseInt(document.getElementById("editId").value);
      let existingData =
        JSON.parse(localStorage.getItem("mlbb_registrations")) || [];
      const index = existingData.findIndex((data) => data.id === id);

      if (index !== -1) {
        existingData[index].tim = document.getElementById("editTim").value;
        existingData[index].instalasi = document.getElementById("editInstalasi").value;
        existingData[index].ketua = document.getElementById("editKetua").value;
        existingData[index].wa = document.getElementById("editWa").value;
        existingData[index].idGame = document.getElementById("editIdGame").value;

        try {
          localStorage.setItem(
            "mlbb_registrations",
            JSON.stringify(existingData),
          );
          closeEditModal();
          renderAdminData();

          if (localStorage.getItem("mlbb_bracket")) {
            showCustomAlert(
              "Data Diperbarui",
              "Data tim berhasil disimpan. Karena Anda mengubah NAMA TIM, sangat disarankan untuk melakukan 'Reset Bagan' dan 'Spin Lawan' ulang agar bagan ter-update dengan nama baru.",
              "warning",
            );
          } else {
            showCustomAlert(
              "Tersimpan",
              "Perubahan data berhasil disimpan.",
              "success",
            );
          }
        } catch (e) {
          showCustomAlert(
            "Gagal Menyimpan",
            "Penyimpanan browser penuh. Perubahan gagal disimpan.",
            "error",
          );
        }
      }
    });
  }
});

function cekStatusLoginAdmin() {
  const isLogged = sessionStorage.getItem("adminSesiAktif");
  const loginSect = document.getElementById("admin-login-section");
  const dashSect = document.getElementById("admin-dashboard-section");

  if (!loginSect || !dashSect) return;

  if (isLogged === "true") {
    loginSect.classList.add("hidden");
    dashSect.classList.remove("hidden");
    renderAdminData();
    loadAdminSettingsForm();
    switchAdminTab("pendaftar");
  } else {
    loginSect.classList.remove("hidden");
    dashSect.classList.add("hidden");
  }
}

function adminLogout() {
  sessionStorage.removeItem("adminSesiAktif");
  cekStatusLoginAdmin();
  showCustomAlert("Logout Selesai", "Anda telah keluar dari Panel Admin.", "info");
}

// ----------------------------------------------------
// DATABASE CRUD ACTIONS
// ----------------------------------------------------
function renderAdminData() {
  const tbody = document.getElementById("adminTableBody");
  const emptyState = document.getElementById("emptyState");
  if (!tbody || !emptyState) return;

  const existingData =
    JSON.parse(localStorage.getItem("mlbb_registrations")) || [];

  const countEl = document.getElementById("registrants-count");
  if (countEl) {
    countEl.innerText = `${existingData.length} Tim`;
  }

  tbody.innerHTML = "";
  if (existingData.length === 0) {
    emptyState.classList.remove("hidden");
    tbody.parentElement.parentElement.classList.add("hidden");
  } else {
    emptyState.classList.add("hidden");
    tbody.parentElement.parentElement.classList.remove("hidden");

    existingData.forEach((data, index) => {
      tbody.innerHTML += `
        <tr class="hover:bg-slate-50 transition">
          <td class="px-6 py-4 font-bold text-slate-500">${index + 1}</td>
          <td class="px-6 py-4 font-extrabold text-blue-900">${data.tim}</td>
          <td class="px-6 py-4">
            <div class="font-bold text-slate-700">${data.ketua}</div>
            <div class="text-[11px] text-slate-400 font-extrabold mt-0.5">${data.instalasi || '-'}</div>
          </td>
          <td class="px-6 py-4 text-slate-500 font-semibold">${data.wa}</td>
          <td class="px-6 py-4 text-slate-500 font-semibold">${data.idGame}</td>
          <td class="px-6 py-4">
            ${data.bukti && data.bukti.trim() ? `
            <a 
              href="${data.bukti}" 
              target="_blank" 
              class="inline-flex px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-xl text-xs font-bold transition border border-blue-200/40 shadow-sm"
            >
              Lihat Bukti
            </a>
            ` : `
            <span class="inline-flex px-4 py-2 bg-slate-50 text-slate-400 rounded-xl text-xs font-bold border border-slate-200/40 cursor-not-allowed">
              Tidak Ada Bukti
            </span>
            `}
          </td>
          <td class="px-6 py-4 text-center">
            <div class="inline-flex gap-2">
              <button 
                onclick="bukaEditModal(${data.id})" 
                class="px-4 py-2 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-xl text-xs font-bold transition border border-amber-200/40"
              >
                Edit
              </button>
              <button 
                onclick="hapusData(${data.id})" 
                class="px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-xl text-xs font-bold transition border border-red-200/40"
              >
                Hapus
              </button>
            </div>
          </td>
        </tr>
      `;
    });
  }
}

function bukaEditModal(id) {
  const dataEdit = (
    JSON.parse(localStorage.getItem("mlbb_registrations")) || []
  ).find((d) => d.id === id);

  if (dataEdit) {
    document.getElementById("editId").value = dataEdit.id;
    document.getElementById("editTim").value = dataEdit.tim;
    document.getElementById("editInstalasi").value = dataEdit.instalasi || "";
    document.getElementById("editKetua").value = dataEdit.ketua;
    document.getElementById("editWa").value = dataEdit.wa;
    document.getElementById("editIdGame").value = dataEdit.idGame;
    document.getElementById("editModal").classList.remove("hidden");
  }
}

function closeEditModal() {
  document.getElementById("editModal").classList.add("hidden");
}

function hapusData(id) {
  showCustomConfirm(
    "Hapus Tim Pendaftaran",
    "Apakah Anda yakin ingin menghapus data tim ini? Bagan turnamen akan otomatis di-reset bila pendaftar dihapus!",
    () => {
      let existingData =
        JSON.parse(localStorage.getItem("mlbb_registrations")) || [];
      existingData = existingData.filter((data) => data.id !== id);
      localStorage.setItem("mlbb_registrations", JSON.stringify(existingData));

      // Silent reset brackets if data gets deleted to prevent match sync breaks
      resetBracket(true);
      renderAdminData();
      showCustomAlert("Terhapus", "Tim pendaftar berhasil dihapus.", "success");
    },
  );
}

// ----------------------------------------------------
// MATCHMAKING & BRACKET CREATION
// ----------------------------------------------------
function resetBracket(silent = false) {
  const clearData = () => {
    localStorage.removeItem("mlbb_bracket");
    localStorage.removeItem("mlbb_bronze_match");
    localStorage.removeItem("mlbb_winners");
    if (!silent) {
      showCustomAlert(
        "Bagan Dikosongkan",
        "Bagan pertandingan dan riwayat juara berhasil di-reset.",
        "success",
      );
    }
  };

  if (!silent) {
    showCustomConfirm(
      "Reset Bagan & Juara",
      "Apakah Anda yakin ingin mengosongkan bagan dan riwayat pemenang saat ini? Semua progres pertandingan akan hilang!",
      clearData,
    );
  } else {
    clearData();
  }
}

function generateSpinBracket() {
  const timData = JSON.parse(localStorage.getItem("mlbb_registrations")) || [];
  if (timData.length < 2) {
    showCustomAlert(
      "Tim Kurang",
      "Dibutuhkan minimal 2 tim terdaftar untuk dapat membuat bagan pertandingan turnamen!",
      "warning",
    );
    return;
  }

  const buatBagan = () => {
    localStorage.removeItem("mlbb_bronze_match");
    localStorage.removeItem("mlbb_winners");

    // Show kocok/randomizer spinner
    document.getElementById("spinModal").classList.remove("hidden");

    setTimeout(() => {
      // Shuffle algorithms (Fisher-Yates style using map/sort)
      let diacak = timData
        .map((value) => ({ value, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ value }) => value);

      let bracketRounds = [];
      let r1 = [];

      // Round 1 population
      for (let i = 0; i < diacak.length; i += 2) {
        let t1 = diacak[i].tim;
        let t2 = diacak[i + 1] ? diacak[i + 1].tim : null;
        r1.push({
          match: Math.floor(i / 2),
          t1: t1,
          t2: t2,
          winner: t2 ? null : t1, // Auto bypass / BYE if no opponent exists
        });
      }
      bracketRounds.push(r1);

      let prevRound = r1;
      // Loop until single final match round remains
      while (prevRound.length > 1) {
        let nextRound = [];
        for (let i = 0; i < prevRound.length; i += 2) {
          let m1 = prevRound[i];
          let m2 = prevRound[i + 1];
          nextRound.push({
            match: Math.floor(i / 2),
            t1: m1.winner || null,
            t2: m2 ? m2.winner || null : null,
            winner: null,
          });
        }
        bracketRounds.push(nextRound);
        prevRound = nextRound;
      }

      localStorage.setItem("mlbb_bracket", JSON.stringify(bracketRounds));
      document.getElementById("spinModal").classList.add("hidden");

      showCustomAlert(
        "Kocok Berhasil!",
        "Bagan matchmaking berjenjang berhasil dibuat! Mengalihkan ke Halaman Bagan.",
        "success",
      );

      // Direct to bagan page after slight delay
      setTimeout(() => {
        window.location.href = "bagan.html";
      }, 1500);
    }, 2000);
  };

  if (localStorage.getItem("mlbb_bracket")) {
    showCustomConfirm(
      "Bagan Sudah Terbentuk",
      "Ini akan menghapus seluruh bagan pertandingan & status pemenang yang sedang berjalan saat ini untuk diacak ulang. Lanjutkan?",
      buatBagan,
    );
  } else {
    buatBagan();
  }
}

// ----------------------------------------------------
// SETTINGS TAB FUNCTIONALITIES & DYNAMIC PANEL EDITING
// ----------------------------------------------------

function switchAdminTab(tabName) {
  const pendaftarTab = document.getElementById("admin-pendaftar-tab");
  const pengaturanTab = document.getElementById("admin-pengaturan-tab");
  const pendaftarBtn = document.getElementById("tab-btn-pendaftar");
  const pengaturanBtn = document.getElementById("tab-btn-pengaturan");

  if (!pendaftarTab || !pengaturanTab || !pendaftarBtn || !pengaturanBtn) return;

  if (tabName === "pendaftar") {
    pendaftarTab.classList.remove("hidden");
    pengaturanTab.classList.add("hidden");
    pendaftarBtn.className = "px-5 py-2.5 rounded-xl bg-blue-900 text-white font-extrabold text-sm shadow-md transition flex items-center gap-2";
    pengaturanBtn.className = "px-5 py-2.5 rounded-xl bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 font-extrabold text-sm transition flex items-center gap-2 border border-slate-100 shadow-sm";
  } else {
    pendaftarTab.classList.add("hidden");
    pengaturanTab.classList.remove("hidden");
    pendaftarBtn.className = "px-5 py-2.5 rounded-xl bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 font-extrabold text-sm transition flex items-center gap-2 border border-slate-100 shadow-sm";
    pengaturanBtn.className = "px-5 py-2.5 rounded-xl bg-blue-900 text-white font-extrabold text-sm shadow-md transition flex items-center gap-2";
    loadAdminSettingsForm();
  }
}

function setRegisterStatus(status) {
  const statusField = document.getElementById("settingStatus");
  const btnBuka = document.getElementById("status-buka-btn");
  const btnTutup = document.getElementById("status-tutup-btn");

  if (!statusField || !btnBuka || !btnTutup) return;

  statusField.value = status;

  if (status === "buka") {
    btnBuka.className = "flex-1 py-3 rounded-xl font-extrabold text-sm transition text-center shadow-md border border-green-200 bg-green-50 text-green-700";
    btnTutup.className = "flex-1 py-3 rounded-xl font-extrabold text-sm transition text-center border border-slate-100 bg-slate-50 text-slate-400";
  } else {
    btnBuka.className = "flex-1 py-3 rounded-xl font-extrabold text-sm transition text-center border border-slate-100 bg-slate-50 text-slate-400";
    btnTutup.className = "flex-1 py-3 rounded-xl font-extrabold text-sm transition text-center shadow-md border border-red-200 bg-red-50 text-red-700";
  }
}

function loadAdminSettingsForm() {
  const settings = getSettings();

  const elStatus = document.getElementById("settingStatus");
  const elBiaya = document.getElementById("settingBiaya");
  const elPenyelenggara = document.getElementById("settingPenyelenggara");
  const elNamaTurnamen = document.getElementById("settingNamaTurnamen");
  const elEventSub = document.getElementById("settingEventSub");
  const elLinkWa = document.getElementById("settingLinkWa");
  const elDeskripsi = document.getElementById("settingDeskripsi");
  const elPosterPreview = document.getElementById("settingPosterPreview");
  const elPosterBase64 = document.getElementById("settingPosterBase64");

  if (elStatus) setRegisterStatus(settings.statusPendaftaran);
  if (elBiaya) elBiaya.value = settings.biayaPendaftaran;
  if (elPenyelenggara) elPenyelenggara.value = settings.penyelenggara;
  if (elNamaTurnamen) elNamaTurnamen.value = settings.namaTurnamen;
  if (elEventSub) elEventSub.value = settings.eventSub;
  if (elLinkWa) elLinkWa.value = settings.linkWaGroup;
  if (elDeskripsi) elDeskripsi.value = settings.deskripsi;
  if (elPosterPreview && settings.posterImg) elPosterPreview.src = settings.posterImg;
  if (elPosterBase64) elPosterBase64.value = settings.posterImg;
}

// Attach settings form submit listener and poster upload listener
document.addEventListener("DOMContentLoaded", () => {
  const settingsForm = document.getElementById("settingsForm");
  if (settingsForm) {
    settingsForm.addEventListener("submit", function (e) {
      e.preventDefault();
      saveAdminSettings();
    });
  }

  const posterFileInput = document.getElementById("settingPosterFile");
  if (posterFileInput) {
    posterFileInput.addEventListener("change", function () {
      const file = this.files[0];
      if (file) {
        // Show loading modal
        document.getElementById("loadingModal").classList.remove("hidden");

        const reader = new FileReader();
        reader.onload = function (event) {
          const img = new Image();
          img.onload = function () {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");

            // Compress to max width 400px to avoid LocalStorage quota issue (base64 image size is large)
            const MAX_WIDTH = 400;
            const MAX_HEIGHT = 500; // Keep aspect ratios nicely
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

            const compressedBase64 = canvas.toDataURL("image/jpeg", 0.6); // 60% quality
            document.getElementById("settingPosterBase64").value = compressedBase64;
            document.getElementById("settingPosterPreview").src = compressedBase64;

            document.getElementById("loadingModal").classList.add("hidden");
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }
});

function saveAdminSettings() {
  const updatedSettings = {
    statusPendaftaran: document.getElementById("settingStatus").value,
    biayaPendaftaran: document.getElementById("settingBiaya").value,
    penyelenggara: document.getElementById("settingPenyelenggara").value,
    namaTurnamen: document.getElementById("settingNamaTurnamen").value,
    eventSub: document.getElementById("settingEventSub").value,
    linkWaGroup: document.getElementById("settingLinkWa").value,
    deskripsi: document.getElementById("settingDeskripsi").value,
    posterImg: document.getElementById("settingPosterBase64").value || "posterml.png"
  };

  try {
    localStorage.setItem("mlbb_settings", JSON.stringify(updatedSettings));
    showCustomAlert(
      "Pengaturan Disimpan",
      "Seluruh konfigurasi tampilan dan status pendaftaran berhasil diperbarui secara langsung!",
      "success"
    );
  } catch (e) {
    showCustomAlert(
      "Gagal Menyimpan",
      "Penyimpanan browser penuh. Coba gunakan gambar poster yang ukurannya lebih kecil atau kompres terlebih dahulu.",
      "error"
    );
  }
}

function resetToDefaultSettings() {
  showCustomConfirm(
    "Reset ke Bawaan",
    "Apakah Anda yakin ingin memulihkan semua teks, biaya pendaftaran, poster, dan WhatsApp link ke setelan default pabrik?",
    () => {
      localStorage.removeItem("mlbb_settings");
      loadAdminSettingsForm();
      showCustomAlert("Berhasil Reset", "Pengaturan telah dikembalikan ke bawaan sistem.", "success");
    }
  );
}

function unduhDataPendaftar() {
  const existingData = JSON.parse(localStorage.getItem("mlbb_registrations")) || [];
  if (existingData.length === 0) {
    showCustomAlert(
      "Tidak Ada Data",
      "Belum ada tim terdaftar untuk diunduh.",
      "warning"
    );
    return;
  }

  const settings = getSettings();
  
  // Show loading modal while compiling PDF
  document.getElementById("loadingModal").classList.remove("hidden");

  try {
    // Load jsPDF from the window object
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // 1. Add Document Header
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(30, 58, 138); // #1e3a8a (Primary Blue)
    doc.text("LEMBAR VERIFIKASI KEHADIRAN", 14, 20);

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(234, 179, 8); // #e8b600 (Secondary Yellow)
    doc.text(`${settings.namaTurnamen.toUpperCase()} - ${settings.penyelenggara.toUpperCase()}`, 14, 25);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text(settings.eventSub, 14, 29);

    // Meta Info
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Tanggal Cetak: ${new Date().toLocaleString("id-ID")}`, 145, 25);
    doc.text(`Total Tim: ${existingData.length} Tim Terdaftar`, 145, 29);

    // Header separator line
    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(0.6);
    doc.line(14, 32, 196, 32);

    // 2. Compile Table Data
    const tableHeaders = [["No", "Nama Tim", "Ketua / Asal Sekolah", "No. WhatsApp", "ID Game & Server", "Konfirmasi Absensi & TTD"]];
    const tableRows = existingData.map((data, index) => {
      return [
        index + 1,
        data.tim,
        `${data.ketua}\n${data.instalasi || '-'}`,
        data.wa,
        data.idGame,
        "[   ] Hadir | TTD: ________"
      ];
    });

    // 3. Generate Table using AutoTable plugin
    doc.autoTable({
      head: tableHeaders,
      body: tableRows,
      startY: 36,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 58, 138], // #1e3a8a
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
        halign: 'left'
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [51, 65, 85] // Slate-700
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 10 },
        1: { fontStyle: 'bold', textColor: [30, 58, 138], cellWidth: 35 },
        2: { cellWidth: 45 },
        3: { cellWidth: 28 },
        4: { cellWidth: 28 },
        5: { halign: 'center', fontStyle: 'bold', textColor: [148, 163, 184], cellWidth: 40 }
      },
      styles: {
        font: 'Helvetica',
        cellPadding: 3.5
      },
      didDrawPage: function(data) {
        // Add Page Number Footer on each page
        doc.setFont("Helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Halaman ${data.pageNumber} dari ${doc.internal.getNumberOfPages()}`, 14, 287);
        doc.text("Laporan Resmi STTIS Esports Sony Sugema", 140, 287);
      }
    });

    // 4. Add Signatures (Signature section should be drawn below the table)
    const finalY = doc.lastAutoTable.finalY + 15;
    
    // Check if we have enough space on the current page for the signature block, otherwise add page
    if (finalY > 240) {
      doc.addPage();
      drawSignatureBlock(doc, 30);
    } else {
      drawSignatureBlock(doc, finalY);
    }

    // Save the PDF
    const filename = `LEMBAR VERIFIKASI KEHADIRAN ${settings.namaTurnamen.replace(/\s+/g, '_')}.pdf`;
    doc.save(filename);

    showCustomAlert(
      "Unduhan Selesai",
      "Berkas PDF Lembar Absensi pendaftaran berhasil diunduh ke perangkat Anda.",
      "success"
    );
  } catch (error) {
    console.error("Gagal membuat PDF:", error);
    showCustomAlert(
      "Gagal Mengunduh",
      "Terjadi kesalahan saat mengompilasi berkas PDF: " + error.message,
      "error"
    );
  } finally {
    // Hide loading modal
    document.getElementById("loadingModal").classList.add("hidden");
  }
}

function drawSignatureBlock(doc, y) {
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(30, 58, 138);

  // Left Signature
  doc.text("Mengetahui,", 20, y);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("ketua pelaksana", 20, y + 4);
  
  doc.setFontSize(9.5);
  doc.setTextColor(30, 58, 138);
  doc.text("...................................", 20, y + 23);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("E-Sport SEMA STTI SONY SUGEMA", 20, y + 27);

  // Right Signature
  doc.setFontSize(9.5);
  doc.setTextColor(30, 58, 138);
  doc.text("Disetujui Oleh,", 130, y);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("Ketua Senat", 130, y + 4);

  doc.setFontSize(9.5);
  doc.setTextColor(30, 58, 138);
  doc.text("...................................", 130, y + 23);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("SEMA STTI SONY SUGEMA", 130, y + 27);
}

function filterRegistrantsTable() {
  const query = document.getElementById("searchRegistrant").value.toLowerCase();
  const tbody = document.getElementById("adminTableBody");
  if (!tbody) return;

  const rows = tbody.getElementsByTagName("tr");
  let visibleCount = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    // Check Tim, Ketua, and Sekolah text
    const timText = row.cells[1] ? row.cells[1].textContent.toLowerCase() : "";
    const ketuaText = row.cells[2] ? row.cells[2].textContent.toLowerCase() : "";
    const waText = row.cells[3] ? row.cells[3].textContent.toLowerCase() : "";
    const idGameText = row.cells[4] ? row.cells[4].textContent.toLowerCase() : "";

    if (timText.includes(query) || ketuaText.includes(query) || waText.includes(query) || idGameText.includes(query)) {
      row.style.display = "";
      visibleCount++;
    } else {
      row.style.display = "none";
    }
  }

  // Update counter with search results info
  const countEl = document.getElementById("registrants-count");
  if (countEl) {
    const totalData = (JSON.parse(localStorage.getItem("mlbb_registrations")) || []).length;
    if (query) {
      countEl.innerText = `${visibleCount} dari ${totalData} Tim`;
    } else {
      countEl.innerText = `${totalData} Tim`;
    }
  }
}
