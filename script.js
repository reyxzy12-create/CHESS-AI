
import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.0.0/dist/esm/chess.js";

const $ = (id) => document.getElementById(id);
const game = new Chess();


const symbols = {
  w: {
    k: "♚",
    q: "♛",
    r: "♜",
    b: "♝",
    n: "♞",
    p: "♟"
  },
  b: {
    k: "♚",
    q: "♛",
    r: "♜",
    b: "♝",
    n: "♞",
    p: "♟"
  }
};


let mode = "ai";
let selected = null;
let legalTargets = [];
let flipped = false;
let engine = null;
let engineReady = false;
let engineBusy = false;
let pendingEngineAction = null;
let analysisCallback = null;
let lastMove = null;
let chatHistory = [];
let toastTimer;

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("show");
  }, 2400);
}

function startGame(nextMode) {
  mode = nextMode;
  game.reset();

  selected = null;
  legalTargets = [];
  lastMove = null;
  flipped = false;
  chatHistory = [];

  $("homeView").classList.add("hidden");
  $("gameView").classList.remove("hidden");
  $("aiFab").classList.remove("hidden");
  $("aiPanel").classList.add("hidden");

  $("gameTitle").textContent =
    mode === "ai" ? "Play vs AI" : "Play with Friend";

  $("gameEyebrow").textContent =
    mode === "ai" ? "CHALLENGE THE ENGINE" : "LOCAL TWO PLAYER";

  $("opponentName").textContent =
    mode === "ai" ? "Stockfish" : "Pemain 2";

  $("opponentCaption").textContent =
    mode === "ai" ? "Komputer · Hitam" : "Bermain bergantian";

  $("userName").textContent =
    mode === "ai" ? "Kamu" : "Pemain 1";

  $("userCaption").textContent =
    mode === "ai" ? "Pemain · Putih" : "Putih";

  $("chatMessages").innerHTML =
    '<div class="chat-bubble assistant">Halo! Aku tutor caturmu. Tanyakan langkah terbaik, strategi, atau alasan sebuah langkah. Aku akan melihat posisi papan saat ini. ♟️</div>';

  render();
  updateStatus();

  if (mode === "ai" && !engineReady) {
    toast("Engine sedang disiapkan. Kamu tetap bisa mulai bermain.");
  }
}

function goHome() {
  $("gameView").classList.add("hidden");
  $("homeView").classList.remove("hidden");
  $("aiFab").classList.add("hidden");
  $("aiPanel").classList.add("hidden");
}

function render() {
  const board = $("chessBoard");
  board.innerHTML = "";

  const ranks = flipped
    ? [1,2,3,4,5,6,7,8]
    : [8,7,6,5,4,3,2,1];

  const files = flipped
    ? ["h","g","f","e","d","c","b","a"]
    : ["a","b","c","d","e","f","g","h"];

  for (const rank of ranks) {
    for (const file of files) {
      const square = file + rank;
      const piece = game.get(square);
      const fileIndex = file.charCodeAt(0) - 97;

      const isLight = (fileIndex + rank) % 2 === 0;

      const btn = document.createElement("button");

      btn.className = "square " + (isLight ? "light" : "dark");
      btn.dataset.square = square;
      btn.setAttribute("role", "gridcell");

      btn.setAttribute(
        "aria-label",
        square + (piece ? " " + piece.color + " " + piece.type : "")
      );

      if (selected === square) {
        btn.classList.add("selected");
      }

      if (
        lastMove &&
        (lastMove.from === square || lastMove.to === square)
      ) {
        btn.classList.add("last-move");
      }

      if (legalTargets.includes(square)) {
        btn.classList.add("legal");

        if (piece) {
          btn.classList.add("has-piece");
        }
      }

      if (piece) {
        const span = document.createElement("span");

        span.className =
          "piece " + (piece.color === "w" ? "white" : "black");

        span.textContent = symbols[piece.color][piece.type];

        btn.appendChild(span);
      }

      btn.addEventListener("click", () => {
        onSquareClick(square);
      });

      board.appendChild(btn);
    }
  }

  renderMoves();
  updateStatus();
}

function onSquareClick(square) {
  if (
    game.isGameOver() ||
    (mode === "ai" && game.turn() === "b") ||
    engineBusy
  ) {
    return;
  }

  const piece = game.get(square);

  if (selected && legalTargets.includes(square)) {
    makeMove(selected, square);
    return;
  }

  if (piece && piece.color === game.turn()) {
    selected = square;

    legalTargets = game
      .moves({ square, verbose: true })
      .map(move => move.to);
  } else {
    selected = null;
    legalTargets = [];
  }

  render();
}

function makeMove(from, to) {
  try {
    const move = game.move({
      from,
      to,
      promotion: "q"
    });

    if (!move) return;

    lastMove = {
      from: move.from,
      to: move.to
    };

    selected = null;
    legalTargets = [];

    render();

    if (
      mode === "ai" &&
      !game.isGameOver() &&
      game.turn() === "b"
    ) {
      requestEngineMove();
    }
  } catch (e) {
    toast("Langkah tidak valid.");
  }
}

function renderMoves() {
  const list = $("moveList");
  const history = game.history();

  $("moveCount").textContent = history.length + " langkah";

  if (!history.length) {
    list.innerHTML =
      '<div class="empty-moves">Langkah akan muncul di sini.</div>';
    return;
  }

  list.innerHTML = "";

  for (let i = 0; i < history.length; i += 2) {
    const row = document.createElement("div");
    row.className = "move-row";

    const num = document.createElement("span");
    num.className = "move-number";
    num.textContent = (i / 2 + 1) + ".";

    const white = document.createElement("span");
    white.className = "move-san";
    white.textContent = history[i];

    const black = document.createElement("span");
    black.className = "move-san";
    black.textContent = history[i + 1] || "";

    row.append(num, white, black);
    list.appendChild(row);
  }

  list.scrollTop = list.scrollHeight;
}

function updateStatus() {
  const status = $("gameStatus");
  const hint = $("statusHint");
  const dot = $("statusDot");

  $("whiteTurn").classList.toggle(
    "active",
    game.turn() === "w" && !game.isGameOver()
  );

  $("blackTurn").classList.toggle(
    "active",
    game.turn() === "b" && !game.isGameOver()
  );

  dot.style.background = "#16834a";

  if (game.isCheckmate()) {
    status.textContent = "Skakmat!";
    hint.textContent =
      game.turn() === "w" ? "Hitam menang." : "Putih menang.";
  } else if (game.isDraw()) {
    status.textContent = "Permainan seri";
    hint.textContent = "Tidak ada pemenang pada permainan ini.";
  } else if (game.isCheck()) {
    status.textContent = "Skak!";
    hint.textContent = "Raja sedang diserang. Lindungi rajamu.";
    dot.style.background = "#d69b2f";
  } else if (engineBusy) {
    status.textContent = "Stockfish berpikir…";
    hint.textContent = "Komputer sedang mencari langkah terbaik.";
  } else {
    status.textContent =
      game.turn() === "w"
        ? (mode === "ai" ? "Giliran kamu" : "Giliran putih")
        : (mode === "ai" ? "Giliran Stockfish" : "Giliran hitam");

    hint.textContent =
      "Pilih bidak untuk melihat langkah yang tersedia.";
  }

  if (game.isGameOver()) {
    toast(
      game.isCheckmate()
        ? "Permainan selesai — skakmat!"
        : "Permainan selesai — seri."
    );
  }
}

function initEngine() {
  const url =
    "https://cdn.jsdelivr.net/npm/stockfish@17.1.0/bin/stockfish-17.1-lite-single-03e3232.js";

  try {
    const workerSource = `importScripts("${url}");`;

    const workerBlob = new Blob(
      [workerSource],
      { type: "text/javascript" }
    );

    engine = new Worker(URL.createObjectURL(workerBlob));

    engine.onmessage = (event) => {
      const line =
        typeof event.data === "string" ? event.data : "";

      if (line === "uciok") {
        engine.postMessage("isready");
      }

      if (line === "readyok") {
        engineReady = true;

        $("engineStatus").textContent = "Stockfish siap";

        $("engineDot").parentElement.classList.add("ready");

        if (pendingEngineAction) {
          const action = pendingEngineAction;
          pendingEngineAction = null;
          action();
        }
      }

      if (line.startsWith("bestmove")) {
        const best = line.split(/\s+/)[1];

        engineBusy = false;

        if (
          analysisCallback &&
          best &&
          best !== "(none)"
        ) {
          const callback = analysisCallback;
          analysisCallback = null;
          callback(best);
          return;
        }

        if (
          best &&
          best !== "(none)" &&
          mode === "ai" &&
          !game.isGameOver() &&
          game.turn() === "b"
        ) {
          const move = game.move({
            from: best.slice(0, 2),
            to: best.slice(2, 4),
            promotion: best[4] || "q"
          });

          if (move) {
            lastMove = {
              from: move.from,
              to: move.to
            };
          }
        }

        render();
      }
    };

    engine.onerror = () => {
      engineReady = false;

      $("engineStatus").textContent = "Engine tidak tersedia";

      $("engineDot").parentElement.classList.remove("ready");
    };

    engine.postMessage("uci");
  } catch (e) {
    $("engineStatus").textContent = "Engine tidak tersedia";
  }
}

function runWhenEngineReady(action) {
  if (engineReady) {
    action();
  } else {
    pendingEngineAction = action;
    toast("Menunggu Stockfish siap…");
  }
}

function requestEngineMove() {
  if (!engine) {
    toast("Stockfish belum berhasil dimuat.");
    return;
  }

  runWhenEngineReady(() => {
    engineBusy = true;
    updateStatus();

    engine.postMessage("position fen " + game.fen());
    engine.postMessage("go depth 12");
  });
}

function undoMove() {
  if (!game.history().length || engineBusy) return;

  game.undo();

  if (
    mode === "ai" &&
    game.turn() === "b" &&
    game.history().length
  ) {
    game.undo();
  }

  const h = game.history({ verbose: true });

  lastMove = h.length
    ? {
        from: h[h.length - 1].from,
        to: h[h.length - 1].to
      }
    : null;

  selected = null;
  legalTargets = [];

  render();
}

function resetGame() {
  game.reset();

  selected = null;
  legalTargets = [];
  lastMove = null;
  engineBusy = false;

  render();

  if (mode === "ai" && engine) {
    engine.postMessage("stop");
  }
}

function askTutor(question) {
  if (!question.trim()) return;

  addChat(question, "user");
  $("chatInput").value = "";

  const loading = addChat(
    "Sedang memeriksa posisi dengan Stockfish…",
    "assistant"
  );

  const sendToGemini = (
    bestMoveUci = null,
    bestMoveSan = null
  ) => {
    const context = {
      fen: game.fen(),
      pgn: game.pgn(),

      turn: game.turn() === "w" ? "Putih" : "Hitam",

      status: game.isGameOver()
        ? (game.isCheckmate() ? "Skakmat" : "Seri")
        : game.isCheck()
          ? "Skak"
          : "Permainan berlangsung",

      lastMove:
        game.history().slice(-1)[0] || "Belum ada langkah",

      bestMoveUci,
      bestMoveSan,

      mode:
        mode === "ai"
          ? "Melawan Stockfish"
          : "Dua pemain lokal"
    };

    fetch("/api/chat", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        message: question,
        context,
        history: chatHistory.slice(-8)
      })
    })
      .then(async (r) => {
        const data = await r.json();

        if (!r.ok) {
          throw new Error(
            data.error || "Permintaan AI gagal."
          );
        }

        return data;
      })
      .then((data) => {
        loading.textContent = data.reply;

        chatHistory.push(
          { role: "user", content: question },
          { role: "model", content: data.reply }
        );
      })
      .catch((err) => {
        loading.textContent =
          err.message.includes("GEMINI_API_KEY")
            ? "API Key Gemini belum dipasang di Vercel."
            : err.message;

        loading.classList.add("error");
      });
  };

  if (
    engineReady &&
    !engineBusy &&
    !game.isGameOver()
  ) {
    analysisCallback = (uci) => {
      let san = null;

      if (uci) {
        try {
          const probe = new Chess(game.fen());

          const move = probe.move({
            from: uci.slice(0, 2),
            to: uci.slice(2, 4),
            promotion: uci[4] || "q"
          });

          san = move?.san || null;
        } catch {}
      }

      sendToGemini(uci, san);
    };

    engine.postMessage("position fen " + game.fen());
    engine.postMessage("go depth 14");
  } else {
    sendToGemini();
  }
}

function addChat(text, who) {
  const el = document.createElement("div");

  el.className = "chat-bubble " + who;
  el.textContent = text;

  $("chatMessages").appendChild(el);

  $("chatMessages").scrollTop =
    $("chatMessages").scrollHeight;

  return el;
}

$("playAi").addEventListener("click", () => {
  startGame("ai");
});

$("playFriend").addEventListener("click", () => {
  startGame("friend");
});

$("backHome").addEventListener("click", goHome);
$("homeButton").addEventListener("click", goHome);

$("undoButton").addEventListener("click", undoMove);
$("resetButton").addEventListener("click", resetGame);

$("flipButton").addEventListener("click", () => {
  flipped = !flipped;
  render();
});

$("aiFab").addEventListener("click", () => {
  $("aiPanel").classList.toggle("hidden");
  $("chatInput").focus();
});

$("closeAi").addEventListener("click", () => {
  $("aiPanel").classList.add("hidden");
});

$("chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  askTutor($("chatInput").value);
});

document.querySelectorAll(".suggestion").forEach((btn) => {
  btn.addEventListener("click", () => {
    askTutor(btn.dataset.prompt);
  });
});

initEngine();
