(() => {
  "use strict";
  const cfg = window.BLUUNBI_CONFIG;
  const $ = (s) => document.querySelector(s);
  const storageKey = "bluunbi-room-save-v1";
  const freshSave = () => ({
    playerName: "RookiePlayer", ram: 250, level: 1, gamesPlayed: 0,
    background: cfg.defaultBackground || "",
    tier: 0,
    owned: ["old-pc", "wood-desk"],
    placed: ["old-pc", "wood-desk"],
    plaques: [],
    showHotspots: true
  });
  let state;
  try { state = { ...freshSave(), ...JSON.parse(localStorage.getItem(storageKey) || "{}") }; }
  catch { state = freshSave(); }

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(state));
    $("#saveIndicator").textContent = "● SAVED IN THIS BROWSER";
    $("#ramBalance").textContent = state.ram;
  };
  const escapeHTML = (s) => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  const itemById = id => [...cfg.starterItems, ...cfg.shopItems].find(x => x.id === id);
  const roomImage = $("#roomImage");
  function setBackground(path) {
    state.background = path || "";
    roomImage.style.backgroundImage = path ? `url("${path.replace(/["\\]/g, "")}")` : "";
    roomImage.classList.toggle("has-image", !!path);
    save();
  }
  function applyRoom() {
    $("#playerName").textContent = state.playerName;
    $("#roomTier").textContent = `TIER ${state.tier + 1} · ${cfg.tiers[state.tier]}`;
    $("#ramBalance").textContent = state.ram;
    $("#showHotspots").checked = state.showHotspots;
    document.querySelectorAll(".hotspot").forEach(el => el.hidden = !state.showHotspots);
    Object.entries(cfg.room.hotspots).forEach(([id, pos]) => {
      const el = document.querySelector(`[data-object="${id}"]`);
      if (el) { el.style.left = pos.left; el.style.top = pos.top; }
    });
    setBackground(state.background);
  }
  let activePanel = "computer";
  function panel(title, html) {
    $("#panelTitle").textContent = title;
    $("#panelContent").innerHTML = html;
    $("#panelShell").classList.add("open");
  }
  function closePanel() { $("#panelShell").classList.remove("open"); }
  function setActive(name) {
    activePanel = name;
    document.querySelectorAll(".quick-link").forEach(b => b.classList.toggle("active", b.dataset.panel === name));
    renderPanel();
  }
  function renderPanel() {
    if (activePanel === "computer") {
      panel("Your universe starts here.", `
        <div class="welcome-grid">
          <div class="welcome-copy"><span class="eyebrow">WELCOME TO BLUUNBI</span><h2>Build your world.<br><em>Earn your place.</em></h2><p>Play games, earn RAM, upgrade your bedroom, and make your setup something worth showing off.</p><div class="button-row"><button class="primary-button" data-go="games">PLAY GAMES</button><button class="ghost-button" data-go="collection">VIEW MY ITEMS</button></div></div>
          <div class="stats-card"><small>YOUR CURRENT PROGRESS</small><div class="big-stat">${state.ram.toLocaleString()} <span>RAM</span></div><div class="stat-line"><span>Gamer level</span><b>${state.level} · Rookie</b></div><div class="stat-line"><span>Games played</span><b>${state.gamesPlayed}</b></div><div class="stat-line"><span>Owned items</span><b>${state.owned.length}</b></div></div>
        </div>
        <div class="section-title"><div><small class="eyebrow">YOUR ROOM</small><h3>Make it yours</h3></div><button class="text-button" data-go="collection">OPEN COLLECTION →</button></div>
        <div class="mini-grid"><article class="mini-card"><span>01 / PLAY</span><b>Earn RAM</b><p>Play quick games and build your balance.</p></article><article class="mini-card"><span>02 / UPGRADE</span><b>Change your room</b><p>Buy items and make them part of your space.</p></article><article class="mini-card"><span>03 / SHOW OFF</span><b>Build your legacy</b><p>Unlock plaques and display your achievements.</p></article></div>`);
    } else if (activePanel === "games") {
      panel("Choose a game.", `<div class="games-grid">
        <article class="game-card"><div class="game-art reaction-art">⚡</div><div class="game-card-body"><small>ARCADE · QUICK PLAY</small><h3>Reaction Rush</h3><p>Wait for the signal. Tap as fast as you can.</p><button class="primary-button" id="startReaction">PLAY · EARN RAM</button></div></article>
        <article class="game-card"><div class="game-art quiz-art">?</div><div class="game-card-body"><small>TRIVIA · QUICK PLAY</small><h3>Quick Quiz</h3><p>Test your gaming knowledge with a quick question.</p><button class="primary-button" id="startQuiz">PLAY · EARN RAM</button></div></article>
      </div><div id="gameStage" class="game-stage"><span class="eyebrow">GAME ROOM</span><p>Choose a game to start playing.</p></div>`);
      $("#startReaction").onclick = reactionGame;
      $("#startQuiz").onclick = quizGame;
    } else if (activePanel === "plaques") {
      const earned = cfg.plaques.map(p => ({...p, unlocked: state.plaques.includes(p.id)}));
      panel("Your achievements.", `<p class="muted intro">Five legendary wall plaques. They are earned through real milestones, not bought with RAM.</p><div class="plaques-grid">${earned.map((p,i)=>`<article class="plaque ${p.unlocked?"earned":"locked"}"><div class="plaque-icon">${p.unlocked?"✦":"◇"}</div><small>BLUUNBI LEGACY · 0${i+1}</small><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.requirement)}</p><span>${p.unlocked?"UNLOCKED":"LOCKED"}</span></article>`).join("")}</div>`);
    } else if (activePanel === "collection") {
      const owned = state.owned.map(itemById).filter(Boolean);
      const shop = cfg.shopItems.filter(item => !state.owned.includes(item.id));
      panel("Your room collection.", `<div class="section-title"><div><small class="eyebrow">OWNED ITEMS</small><h3>Things you've collected</h3></div><span class="muted">${owned.length} ITEMS</span></div><div class="items-grid">${owned.length ? owned.map(item=>`<article class="item-card"><div class="item-icon">${iconFor(item.category)}</div><div><b>${escapeHTML(item.name)}</b><small>${escapeHTML(item.category)}</small><p>${escapeHTML(item.description)}</p></div><span class="owned-tag">OWNED</span></article>`).join("") : `<p class="muted">No items yet.</p>`}</div><div class="section-title shop-heading"><div><small class="eyebrow">SETUP SHOP</small><h3>Upgrade your bedroom</h3></div><span class="ram-pill">◆ ${state.ram} RAM</span></div><div class="items-grid">${shop.map(item=>`<article class="item-card shop-item"><div class="item-icon">${iconFor(item.category)}</div><div><b>${escapeHTML(item.name)}</b><small>${escapeHTML(item.category)}</small><p>${escapeHTML(item.description)}</p><strong>${item.price} RAM</strong></div><button class="buy-button" data-buy="${item.id}">BUY</button></article>`).join("") || `<p class="muted">You've bought everything in this starter shop.</p>`}</div><p class="footnote">Demo purchases are saved in this browser. Physical placement and account syncing are part of the next build stage.</p>`);
      document.querySelectorAll("[data-buy]").forEach(btn => btn.onclick = () => buyItem(btn.dataset.buy));
    } else if (activePanel === "profile") {
      panel("Your BLUUNBI Gamer ID.", `<div class="profile-card"><div class="profile-avatar">B</div><div><small class="eyebrow">OFFICIAL GAMER ID</small><h2>${escapeHTML(state.playerName)}</h2><p class="muted">PLAYER #000001 · ROOKIE</p></div></div><div class="profile-stats"><div><b>${state.level}</b><small>LEVEL</small></div><div><b>${state.ram.toLocaleString()}</b><small>RAM</small></div><div><b>${state.gamesPlayed}</b><small>GAMES PLAYED</small></div><div><b>${state.plaques.length}</b><small>PLAQUES</small></div></div><p class="muted intro">Your Gamer ID will become your permanent identity across the BLUUNBI universe.</p>`);
    }
    $("#panelContent").querySelectorAll("[data-go]").forEach(b => b.onclick = () => setActive(b.dataset.go));
  }
  function iconFor(cat) { return ({Furniture:"▰",PC:"▣",Lighting:"✧",Decor:"◇"})[cat] || "✦"; }
  function buyItem(id) {
    const item = cfg.shopItems.find(x=>x.id===id);
    if (!item || state.owned.includes(id)) return;
    if (state.ram < item.price) { alert("You need more RAM for this item. Play a game to earn more."); return; }
    state.ram -= item.price; state.owned.push(id); state.placed.push(id); save(); renderPanel();
  }
  function reward(amount) { state.ram += amount; state.gamesPlayed++; save(); }
  function reactionGame() {
    const stage = $("#gameStage");
    stage.innerHTML = `<small class="eyebrow">REACTION RUSH</small><h3>Wait for green…</h3><p class="muted">Tap the button only when it turns green.</p><button class="reaction-target" id="reactionTarget">WAIT</button><p id="reactionResult" class="muted">Ready?</p>`;
    const btn = $("#reactionTarget"), msg = $("#reactionResult");
    let started = 0, stateGame = "waiting", timer;
    const begin = () => { stateGame="go"; btn.classList.add("go"); btn.textContent="TAP NOW"; started=performance.now(); };
    timer = setTimeout(begin, 1400 + Math.random()*2200);
    btn.onclick = () => {
      if (stateGame === "waiting") { clearTimeout(timer); stateGame="early"; btn.textContent="TOO SOON · TRY AGAIN"; msg.textContent="You jumped the signal. Start another round."; }
      else if (stateGame === "go") { const ms=Math.round(performance.now()-started); stateGame="done"; btn.textContent=ms+" ms"; msg.textContent=`Nice reaction! You earned 25 RAM.`; reward(25); }
      else { reactionGame(); }
    };
  }
  function quizGame() {
    const stage=$("#gameStage");
    stage.innerHTML=`<small class="eyebrow">QUICK QUIZ</small><h3>What does RAM help a computer do?</h3><div class="quiz-answers"><button data-answer="a">Store files permanently</button><button data-answer="b">Temporarily hold data in use</button><button data-answer="c">Display graphics only</button></div><p id="quizResult" class="muted">Choose your answer.</p>`;
    stage.querySelectorAll("[data-answer]").forEach(btn=>btn.onclick=()=>{const correct=btn.dataset.answer==="b";$("#quizResult").textContent=correct?"Correct! +20 RAM":"Not quite — RAM temporarily holds data the computer is using.";if(correct)reward(20);stage.querySelectorAll("button").forEach(b=>b.disabled=true);});
  }

  document.querySelectorAll(".quick-link").forEach(b=>b.onclick=()=>setActive(b.dataset.panel));
  document.querySelectorAll(".hotspot").forEach(b=>b.onclick=()=>setActive(({computer:"computer",plaques:"plaques",collection:"collection"})[b.dataset.object]));
  $("#closePanel").onclick=closePanel;
  $("#settingsButton").onclick=()=>$("#settingsDialog").showModal();
  $("#roomSettings").onclick=()=>$("#settingsDialog").showModal();
  const select=$("#backgroundSelect");
  cfg.backgrounds.forEach((bg,i)=>{const o=document.createElement("option");o.value=bg.file;o.textContent=bg.name;select.appendChild(o);});
  select.value=state.background;
  select.onchange=()=>setBackground(select.value);
  $("#backgroundUpload").onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    const reader=new FileReader();reader.onload=()=>{roomImage.style.backgroundImage=`url("${reader.result}")`;roomImage.classList.add("has-image");};reader.readAsDataURL(f);
  };
  $("#saveSettings").onclick=()=>{
    state.playerName=$("#playerNameInput").value.trim()||"RookiePlayer";
    state.showHotspots=$("#showHotspots").checked;
    if(select.value!==state.background)setBackground(select.value);
    applyRoom();save();$("#settingsDialog").close();
  };
  $("#playerNameInput").value=state.playerName;
  applyRoom();save();setActive("computer");
})();
