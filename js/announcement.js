// ----------------------------------------------------
// PENGUMUMAN JUARA RENDERING LOGIC
// ----------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  renderPengumumanJuara();
});

function renderPengumumanJuara() {
  const savedWinners = JSON.parse(localStorage.getItem("mlbb_winners")) || null;
  const podium = document.getElementById("podium-container");
  const empty = document.getElementById("empty-podium");

  if (!podium || !empty) return;

  if (
    savedWinners &&
    (savedWinners.j1 || savedWinners.j2 || savedWinners.j3)
  ) {
    empty.classList.add("hidden");
    podium.classList.remove("hidden");

    document.getElementById("juara-1-name").innerText =
      savedWinners.j1 || "TBD";
    document.getElementById("juara-2-name").innerText =
      savedWinners.j2 || "TBD";
    document.getElementById("juara-3-name").innerText =
      savedWinners.j3 || "TBD";
  } else {
    empty.classList.remove("hidden");
    podium.classList.add("hidden");
  }
}
