// メンバーの初期リスト
const members = [];
let remaining = [...members];
let selected = new Set();
let isDrawing = false;
let drawTimer = null;
let winnerTimeout = null;

const $ = (id) => document.getElementById(id);

// 履歴リストから指定名を削除
function removeFromHistory(name) {
  Array.from($("selectedList").children).forEach((li) => {
    if (li.textContent.trim() === name) li.remove();
  });
}

// 画面表示を更新
function update() {
  $("remainingList").innerHTML = remaining
    .map((n) => `<li${selected.has(n) ? ' class="selected"' : ""}>${n}</li>`)
    .join("");
  Array.from($("selectedList").children).forEach((li) => {
    li.classList.toggle("selected", selected.has(li.textContent.trim()));
  });
  $("remainingCount").textContent = remaining.length;
  $("totalCount").textContent = members.length;
  $("selectedCount").textContent = $("selectedList").children.length;
}

// リストクリックで選択状態切り替え
function handleListClick(e) {
  e.stopPropagation();
  const li = e.target.closest("li");
  if (!li) return;
  const name = li.textContent.trim();
  selected.has(name) ? selected.delete(name) : selected.add(name);
  update();
}
$("remainingList").onclick = handleListClick;
$("selectedList").onclick = handleListClick;

// リスト外クリックで選択解除
document.onclick = (e) => {
  if (
    !$("remainingList").contains(e.target) &&
    !$("selectedList").contains(e.target)
  ) {
    selected.clear();
    update();
  }
};

// 抽選確定処理
function finishDraw() {
  if (!remaining.length) {
    isDrawing = false;
    return;
  }
  const idx = Math.floor(Math.random() * remaining.length);
  const name = remaining.splice(idx, 1)[0];
  $("selectedDisplay").textContent = name;
  const li = document.createElement("li");

  // 演出は必ずwinnerTimeoutで管理
  if (winnerTimeout) {
    clearTimeout(winnerTimeout);
    winnerTimeout = null;
    $("selectedDisplay").classList.remove("winner");
    $("messageBox").textContent = "";
  }
  $("selectedDisplay").classList.add("winner");
  winnerTimeout = setTimeout(() => {
    $("selectedDisplay").classList.remove("winner");
    $("messageBox").textContent = "";
    winnerTimeout = null;
  }, 1200);

  li.textContent = name;
  $("selectedList").insertBefore(li, $("selectedList").firstChild);
  update();
  $("selectedList").scrollTop = 0;
  isDrawing = false;
}

// 抽選ボタン処理
$("drawButton").onclick = () => {
  if (isDrawing) {
    if (drawTimer) {
      clearInterval(drawTimer);
      drawTimer = null;
      // 確定演出中ならwinnerTimeoutを中断＆黄色背景を即解除
      if (winnerTimeout) {
        clearTimeout(winnerTimeout);
        winnerTimeout = null;
        $("selectedDisplay").classList.remove("winner");
        $("messageBox").textContent = "";
      }
      finishDraw();
    }
    return;
  }
  $("messageBox").textContent = "";
  if (!remaining.length) return;
  selected.clear();
  isDrawing = true;
  let count = 0,
    max = 40;
  drawTimer = setInterval(() => {
    $("selectedDisplay").textContent =
      remaining[Math.floor(Math.random() * remaining.length)];
    if (++count >= max) {
      clearInterval(drawTimer);
      drawTimer = null;
      finishDraw();
    }
  }, 50);
};

// 名前追加ボタン処理
$("addButton").onclick = () => {
  const name = $("nameInput").value.trim();
  if (!name) return ($("messageBox").textContent = "名前を入力してください");
  if (members.includes(name))
    return ($("messageBox").textContent = "すでに存在している名前です");
  members.push(name);
  remaining.push(name);
  $("nameInput").value = "";
  selected.clear();
  $("messageBox").textContent = "";
  update();

  setTimeout(() => {
    $("remainingList").scrollTop = $("remainingList").scrollHeight;
  }, 0);
};

// 名前削除ボタン処理
$("deleteButton").onclick = () => {
  const input = $("nameInput").value.trim();
  const targets = input ? [input] : Array.from(selected);
  if (!targets.length)
    return ($("messageBox").textContent = "名前を入力または選択してください");

  if (input && !members.includes(input)) {
    $("messageBox").textContent = "指定した名前は存在しません";
    return;
  }

  targets.forEach((name) => {
    const idx = remaining.indexOf(name);
    if (idx !== -1) remaining.splice(idx, 1);
    const idx2 = members.indexOf(name);
    if (idx2 !== -1) members.splice(idx2, 1);
    removeFromHistory(name);
  });

  selected.clear();
  $("nameInput").value = "";
  $("messageBox").textContent = "";
  update();
};

// 全削除モーダル表示
$("deleteAllButton").onclick = () => {
  $("deleteAllModal").classList.remove("hidden");
  $("messageBox").textContent = "";
};

// 全削除モーダル外クリックで非表示
$("deleteAllModal").onclick = (e) => {
  if (e.target === $("deleteAllModal")) {
    $("deleteAllModal").classList.add("hidden");
  }
};

// 全削除確定処理
$("confirmDeleteAll").onclick = () => {
  members.length = 0;
  remaining.length = 0;
  selected.clear();
  $("selectedList").innerHTML = "";
  $("selectedDisplay").textContent = "";
  $("nameInput").value = "";
  update();
  $("deleteAllModal").classList.add("hidden");
};

// 全削除キャンセル処理
$("cancelDeleteAll").onclick = () => {
  $("deleteAllModal").classList.add("hidden");
};

// リセットモーダル表示
$("resetButton").onclick = () => {
  $("modalOverlay").classList.remove("hidden");
  $("messageBox").textContent = "";
};

// モーダル外クリックで非表示
$("modalOverlay").onclick = (e) => {
  if (e.target === $("modalOverlay")) {
    $("modalOverlay").classList.add("hidden");
  }
};

// リセット確定処理
$("confirmReset").onclick = () => {
  $("modalOverlay").classList.add("hidden");
  remaining = [...members];
  selected.clear();
  $("selectedDisplay").textContent = "";
  $("selectedList").innerHTML = "";
  $("messageBox").textContent = "";
  update();
  $("selectedList").scrollTop = 0;
};

// リセットキャンセル処理
$("cancelReset").onclick = () => $("modalOverlay").classList.add("hidden");

// 初期表示
update();

// Enterキーで名前追加
$("nameInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault(); // フォーム送信などを防止
    $("addButton").click(); // 追加ボタンのクリック処理を呼び出す
  }
});
