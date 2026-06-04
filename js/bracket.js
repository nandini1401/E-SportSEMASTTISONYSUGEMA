// ----------------------------------------------------
// TOURNAMENT BRACKET RENDERING & MATCH RESULTS
// ----------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  renderBracketData();
});

function renderBracketData() {
  const container = document.getElementById("bracket-container");
  const bronzeContainer = document.getElementById("bronze-match-container");
  if (!container || !bronzeContainer) return;

  const bracket = JSON.parse(localStorage.getItem("mlbb_bracket")) || [];
  const bronzeMatch = JSON.parse(localStorage.getItem("mlbb_bronze_match"));
  const isAdmin = sessionStorage.getItem("adminSesiAktif") === "true";

  // Toggle admin hints
  const hint = document.getElementById("admin-bracket-hint");
  if (hint) {
    if (isAdmin && bracket.length > 0) {
      hint.classList.remove("hidden");
    } else {
      hint.classList.add("hidden");
    }
  }

  // Handle empty bracket state
  if (bracket.length === 0) {
    container.innerHTML = `
      <div class="text-center py-16 opacity-75 w-full max-w-md mx-auto">
        <span class="text-6xl block mb-6 animate-bounce">🏆</span>
        <p class="font-extrabold text-blue-900 text-lg">Belum ada bagan pertandingan.</p>
        <p class="text-sm text-slate-500 mt-2 font-semibold">Admin panitia perlu mengacak bagan lawan dari Admin Panel terlebih dahulu.</p>
      </div>
    `;
    bronzeContainer.innerHTML = "";
    bronzeContainer.classList.add("hidden");
    return;
  }

  let html = "";
  bracket.forEach((matches, roundIndex) => {
    let isFinal = roundIndex === bracket.length - 1;
    let roundName = isFinal
      ? "Babak Final"
      : roundIndex === 0
        ? "Babak Penyisihan"
        : `Babak Lanjutan ${roundIndex}`;

    html += `<div class="bracket-col flex-none w-[280px] flex flex-col gap-6 relative justify-around mt-12 md:mt-0">`;
    html += `<h3 class="md:absolute md:-top-14 left-0 right-0 text-center font-bold text-yellow-600 bg-yellow-50 py-2.5 rounded-xl border border-yellow-200/60 shadow-sm">${roundName}</h3>`;

    matches.forEach((m) => {
      let t2Display = m.t2;
      if (!m.t2 && !m.winner) {
        t2Display = `<span class="text-slate-300 italic text-sm font-medium">Menunggu Musuh...</span>`;
      }
      if (!m.t2 && m.winner) {
        t2Display = `<span class="text-green-500 italic text-sm font-bold">(Lolos / BYE)</span>`;
      }

      let t1Display =
        m.t1 ||
        `<span class="text-slate-300 italic text-sm font-medium">Menunggu Musuh...</span>`;

      let t1Style =
        m.winner === m.t1
          ? "text-green-600 font-extrabold bg-green-50/50"
          : m.winner
            ? "text-slate-400 line-through text-sm font-medium opacity-60"
            : "text-slate-700 font-bold";
      
      let t2Style =
        m.winner === m.t2
          ? "text-green-600 font-extrabold bg-green-50/50"
          : m.winner && m.t2
            ? "text-slate-400 line-through text-sm font-medium opacity-60"
            : "text-slate-700 font-bold";

      let t1Icon = m.winner === m.t1 ? "👑 " : "";
      let t2Icon = m.winner === m.t2 ? "👑 " : "";

      let bgStyle = isFinal
        ? "bg-gradient-to-r from-yellow-50/80 to-white border-yellow-400 shadow-md glow-secondary"
        : "bg-white border-slate-100";
      let headStyle = isFinal
        ? "bg-yellow-500 text-blue-900 font-black"
        : "bg-blue-900 text-white font-extrabold";

      html += `
        <div class="${bgStyle} border-2 rounded-2xl shadow-sm overflow-hidden flex flex-col bracket-connector transition duration-300 hover:border-blue-400/50 relative my-2">
          <div class="${headStyle} text-[10px] py-1.5 px-3 text-center tracking-widest uppercase">
            ${isFinal ? "🏆 GRAND FINAL" : "MATCH " + (m.match + 1)}
          </div>
          <div class="flex flex-col">
            <button 
              onclick="setWinner(${roundIndex}, ${m.match}, '${m.t1}')" 
              ${!isAdmin || !m.t1 || m.winner ? "disabled" : ""}
              class="p-3.5 border-b border-slate-100 text-left truncate transition ${t1Style} ${isAdmin && !m.winner && m.t1 && m.t2 ? "hover:bg-blue-50/50 cursor-pointer" : "cursor-default"}">
                ${t1Icon}${t1Display}
            </button>
            
            <button 
              onclick="setWinner(${roundIndex}, ${m.match}, '${m.t2}')" 
              ${!isAdmin || !m.t2 || m.winner ? "disabled" : ""}
              class="p-3.5 text-left truncate transition ${t2Style} ${isAdmin && !m.winner && m.t1 && m.t2 ? "hover:bg-blue-50/50 cursor-pointer" : "cursor-default"}">
                ${t2Icon}${t2Display}
            </button>
          </div>
        </div>
      `;
    });
    html += `</div>`;
  });

  container.innerHTML = html;

  // Render Bronze Match (3rd Place)
  if (bronzeMatch) {
    bronzeContainer.classList.remove("hidden");

    let t1Style =
      bronzeMatch.winner === bronzeMatch.t1
        ? "text-green-600 font-extrabold bg-green-50/50"
        : bronzeMatch.winner
          ? "text-slate-400 line-through text-sm font-medium opacity-60"
          : "text-slate-700 font-bold";

    let t2Style =
      bronzeMatch.winner === bronzeMatch.t2
        ? "text-green-600 font-extrabold bg-green-50/50"
        : bronzeMatch.winner
          ? "text-slate-400 line-through text-sm font-medium opacity-60"
          : "text-slate-700 font-bold";

    let t1Icon = bronzeMatch.winner === bronzeMatch.t1 ? "👑 " : "";
    let t2Icon = bronzeMatch.winner === bronzeMatch.t2 ? "👑 " : "";

    bronzeContainer.innerHTML = `
      <div class="w-[280px]">
        <div class="bg-gradient-to-r from-orange-50/50 to-white border-2 border-orange-300 rounded-2xl shadow-md overflow-hidden flex flex-col relative my-2">
          <div class="bg-orange-500 text-white text-[10px] font-black py-1.5 px-3 text-center tracking-widest uppercase">
            🥉 PEREBUTAN JUARA 3
          </div>
          <div class="flex flex-col">
            <button 
              onclick="setBronzeWinner('${bronzeMatch.t1}')" 
              ${!isAdmin || bronzeMatch.winner ? "disabled" : ""}
              class="p-3.5 border-b border-slate-100 text-left truncate transition ${t1Style} ${isAdmin && !bronzeMatch.winner ? "hover:bg-orange-50/50 cursor-pointer" : "cursor-default"}">
                ${t1Icon}${bronzeMatch.t1}
            </button>
            
            <button 
              onclick="setBronzeWinner('${bronzeMatch.t2}')" 
              ${!isAdmin || bronzeMatch.winner ? "disabled" : ""}
              class="p-3.5 text-left truncate transition ${t2Style} ${isAdmin && !bronzeMatch.winner ? "hover:bg-orange-50/50 cursor-pointer" : "cursor-default"}">
                ${t2Icon}${bronzeMatch.t2}
            </button>
          </div>
        </div>
      </div>
    `;
  } else {
    bronzeContainer.innerHTML = "";
    bronzeContainer.classList.add("hidden");
  }
}

// Set a winner for a standard tournament match (Admin Action)
function setWinner(roundIndex, matchIndex, teamName) {
  if (!teamName || teamName === "undefined") return;

  let bracket = JSON.parse(localStorage.getItem("mlbb_bracket"));
  if (!bracket) return;

  let match = bracket[roundIndex][matchIndex];
  let isFinal = roundIndex === bracket.length - 1;

  if (!match.t1 || (!match.t2 && match.winner)) return;

  match.winner = teamName;

  // Logic to move winner to next round match tree
  if (!isFinal) {
    let nextMatchIndex = Math.floor(matchIndex / 2);
    let isTeam1 = matchIndex % 2 === 0;

    if (isTeam1) {
      bracket[roundIndex + 1][nextMatchIndex].t1 = teamName;
    } else {
      bracket[roundIndex + 1][nextMatchIndex].t2 = teamName;
    }
    bracket[roundIndex + 1][nextMatchIndex].winner = null;
  }

  localStorage.setItem("mlbb_bracket", JSON.stringify(bracket));

  // Determine if we need to spawn 3rd Place Match (Bronze Match)
  if (bracket.length >= 2) {
    let semiFinalIndex = bracket.length - 2;
    if (roundIndex === semiFinalIndex) {
      checkAndCreateBronzeMatch(bracket);
    }
  }

  // Handle auto champion assignment
  if (isFinal) {
    let loser = teamName === match.t1 ? match.t2 : match.t1;
    autoSetJuara(1, teamName);
    autoSetJuara(2, loser);
    checkAllFinalsDone();
  }

  renderBracketData();
}

// Logic to check and create 3rd place match automatically from semi-final losers
function checkAndCreateBronzeMatch(bracket) {
  let semiFinalRound = bracket[bracket.length - 2];
  if (semiFinalRound.length !== 2) return;

  let sf1 = semiFinalRound[0];
  let sf2 = semiFinalRound[1];

  if (sf1.winner && sf2.winner) {
    let loser1 = sf1.winner === sf1.t1 ? sf1.t2 : sf1.t1;
    let loser2 = sf2.winner === sf2.t1 ? sf2.t2 : sf2.t1;

    if (loser1 && loser2) {
      let bronzeMatch = { t1: loser1, t2: loser2, winner: null };
      let currentBronze = JSON.parse(localStorage.getItem("mlbb_bronze_match"));
      
      if (currentBronze && currentBronze.winner) {
        if (currentBronze.t1 !== loser1 || currentBronze.t2 !== loser2) {
          localStorage.setItem("mlbb_bronze_match", JSON.stringify(bronzeMatch));
          autoSetJuara(3, null);
        }
      } else {
        localStorage.setItem("mlbb_bronze_match", JSON.stringify(bronzeMatch));
      }
    }
  }
}

// Set Bronze Winner (Admin Action)
function setBronzeWinner(teamName) {
  if (!teamName || teamName === "undefined") return;
  let bronzeMatch = JSON.parse(localStorage.getItem("mlbb_bronze_match"));
  if (!bronzeMatch) return;

  bronzeMatch.winner = teamName;
  localStorage.setItem("mlbb_bronze_match", JSON.stringify(bronzeMatch));

  autoSetJuara(3, teamName);
  renderBracketData();
  checkAllFinalsDone();
}

function autoSetJuara(posisi, namaTim) {
  let winners = JSON.parse(localStorage.getItem("mlbb_winners")) || {};
  if (posisi === 1) winners.j1 = namaTim;
  if (posisi === 2) winners.j2 = namaTim;
  if (posisi === 3) winners.j3 = namaTim;

  if (!winners.j1 && !winners.j2 && !winners.j3) {
    localStorage.removeItem("mlbb_winners");
  } else {
    localStorage.setItem("mlbb_winners", JSON.stringify(winners));
  }
}

// Check if all finals matches are tready to auto-complete tournament state
function checkAllFinalsDone() {
  let bracket = JSON.parse(localStorage.getItem("mlbb_bracket"));
  let bronzeMatch = JSON.parse(localStorage.getItem("mlbb_bronze_match"));
  let winners = JSON.parse(localStorage.getItem("mlbb_winners")) || {};

  let isFinalDone =
    bracket &&
    bracket.length > 0 &&
    bracket[bracket.length - 1][0].winner;
  let needsBronze = bracket && bracket.length >= 2;
  let isBronzeDone = !needsBronze || (bronzeMatch && bronzeMatch.winner);

  if (isFinalDone && isBronzeDone && winners.j1) {
    showCustomAlert(
      "Turnamen Selesai!",
      "Semua pertandingan perebutan juara telah usai. Sistem akan mengalihkan Anda ke halaman Pengumuman Juara.",
      "success"
    );
    setTimeout(() => {
      window.location.href = "pengumuman.html";
    }, 2200);
  }
}
