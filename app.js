import { hasFirebaseConfig, saveCloudState, signInWithGoogle, signOut, signedInUser, startCloudSync } from "./data-service.js";
/*
 * JD Compass – first working milestone
 * Data is currently stored in this browser. The same state shape will be moved
 * into Firestore after the Firebase project is configured.
 */
const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "jd-compass-v1";
const today = new Date(); today.setHours(0, 0, 0, 0);
const iso = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const addDays = (date, days) => { const d = new Date(date); d.setDate(d.getDate() + days); return d; };
const formatDate = (value, options = { month: "numeric", day: "numeric" }) => value ? new Intl.DateTimeFormat("zh-TW", options).format(new Date(`${value}T00:00:00`)) : "尚未設定日期";
const esc = (value = "") => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const yearMeta = [
  { label: "2027", title: "第一次考台大科法所", short: "首考", detail: "準備並參加第一次考試。若未錄取，進入法務相關工作，同時準備 2028 再考。", focus: ["盤點考科與備考起點", "建立每週讀書節奏", "報名並參加第一次考試", "準備法務工作備案"] },
  { label: "2028", title: "第二次考試與入學", short: "再考／入學", detail: "若 2027 未錄取，第二次應考；錄取後報到，開始台大科法所修業。", focus: ["準備第二次考試", "確認錄取與報到", "安排入學與課程", "建立修業期間財務規劃"] },
  { label: "2029", title: "科法所修業第 2 年", short: "修業 2", detail: "持續累積研究所成績、科技法研究與法律實務經驗。", focus: ["維持 GPA 與課程進度", "聚焦科技法／國際法研究", "累積研究或實務成果", "持續英文能力"] },
  { label: "2030", title: "科法所修業第 3 年", short: "修業 3", detail: "深化研究方向，盤點 Yale LLM 與美國 JD 的入學條件、時程與成本。", focus: ["推進論文或研究計畫", "整理代表性作品", "研究 Yale LLM 要求", "估算 JD 學費與生活費"] },
  { label: "2031", title: "科法所修業第 4 年", short: "修業 4", detail: "完成重要學業與研究成果，建立推薦人、英文文件與赴美資金方案。", focus: ["完成論文／學位進度檢核", "維繫推薦人關係", "準備英文履歷與寫作樣本", "比較 LLM 與 JD 路徑"] },
  { label: "2032", title: "畢業與赴美路徑選擇", short: "LLM／JD", detail: "完成科法所學位後，依條件與財務選擇申請 Yale Law LLM，或先工作存款再準備美國 JD。", focus: ["完成學位與正式文件", "評估 Yale LLM 申請條件", "估算 JD 資金缺口", "選擇申請或工作存款主線"] },
];
const classicTargets = ["Yale Law School", "Stanford Law School", "University of Chicago Law School", "Harvard Law School", "Columbia Law School", "University of Pennsylvania Carey Law School", "New York University School of Law", "University of Virginia School of Law", "UC Berkeley School of Law", "University of Michigan Law School", "Duke University School of Law", "Northwestern Pritzker School of Law", "Cornell Law School", "Georgetown University Law Center"];
const defaults = () => ({
  tasks: [
    { id: "m1", title: "盤點台大科法所考科、考古題與備考起點", year: 1, quarter: "Q1", month: "", dueDate: "", priority: "high", stage: "foundation", dependencyId: "", done: false, kind: "roadmap" },
    { id: "m2", title: "建立 2027 第一次考試的每週準備計畫", year: 1, quarter: "Q1", month: "", dueDate: "", priority: "high", stage: "foundation", dependencyId: "m1", done: false, kind: "roadmap" },
    { id: "m3", title: "報名並參加 2027 台大科法所考試", year: 1, quarter: "Q3", month: "", dueDate: "", priority: "high", stage: "submission", dependencyId: "m2", done: false, kind: "roadmap" },
    { id: "m4", title: "依 2027 考試結果決定錄取入學或啟動備案", year: 1, quarter: "Q4", month: "", dueDate: "", priority: "high", stage: "transition", dependencyId: "m3", done: false, kind: "roadmap" },
    { id: "m5", title: "若 2027 未錄取：投入法務相關工作並準備再考", year: 1, quarter: "Q4", month: "", dueDate: "", priority: "high", stage: "profile", dependencyId: "m4", done: false, kind: "roadmap" },
    { id: "m6", title: "若需再考：參加 2028 台大科法所第二次考試", year: 2, quarter: "Q1", month: "", dueDate: "", priority: "high", stage: "submission", dependencyId: "", done: false, kind: "roadmap" },
    { id: "m7", title: "確認錄取結果、報到與 2028 入學安排", year: 2, quarter: "Q2", month: "", dueDate: "", priority: "high", stage: "transition", dependencyId: "m4", done: false, kind: "roadmap" },
    { id: "m8", title: "開始科法所修業，建立課程、GPA 與研究計畫", year: 2, quarter: "Q3", month: "", dueDate: "", priority: "high", stage: "foundation", dependencyId: "m7", done: false, kind: "roadmap" },
    { id: "m9", title: "2029：維持 GPA 並累積科技法研究／實務成果", year: 3, quarter: "Q2", month: "", dueDate: "", priority: "medium", stage: "profile", dependencyId: "m8", done: false, kind: "roadmap" },
    { id: "m10", title: "2030：深化研究方向並研究 Yale LLM 與 JD 條件", year: 4, quarter: "Q2", month: "", dueDate: "", priority: "medium", stage: "application", dependencyId: "m9", done: false, kind: "roadmap" },
    { id: "m11", title: "2031：完成論文進度、建立推薦人與英文文件", year: 5, quarter: "Q2", month: "", dueDate: "", priority: "high", stage: "profile", dependencyId: "m10", done: false, kind: "roadmap" },
    { id: "m12", title: "2032：完成科法所學位並整理正式成績與文件", year: 6, quarter: "Q1", month: "", dueDate: "", priority: "high", stage: "transition", dependencyId: "m11", done: false, kind: "roadmap" },
    { id: "m13", title: "2032 路徑 A：確認 Yale Law LLM 資格、時程與申請材料", year: 6, quarter: "Q2", month: "", dueDate: "", priority: "high", stage: "application", dependencyId: "m12", done: false, kind: "application", school: "Yale Law School" },
    { id: "m14", title: "2032 路徑 B：評估美國 JD 資金缺口，規劃法務工作存款與 LSAT", year: 6, quarter: "Q2", month: "", dueDate: "", priority: "high", stage: "lsat", dependencyId: "m12", done: false, kind: "roadmap" },
  ],
  applications: [
    { id: "a1", title: "研究 Yale Law LLM 當年度資格、截止日與要求", school: "Yale Law School", type: "研究", dueDate: "", taskId: "m13", done: false },
    { id: "a2", title: "整理科法所成績、論文摘要與英文履歷", school: "Yale Law School", type: "文件", dueDate: "", taskId: "m12", done: false },
    { id: "a3", title: "確認推薦人及推薦信時程", school: "Yale Law School", type: "推薦信", dueDate: "", taskId: "m13", done: false },
    { id: "a4", title: "若選 JD：追蹤 LSAT、CAS 與目標校申請時程", school: "美國 JD 路徑", type: "研究", dueDate: "", taskId: "m14", done: false },
  ],
  finance: { costs: { tuition: 0, living: 0, testPrep: 0, applications: 0, documents: 0, travel: 0, insurance: 0 }, funds: [] },
  schools: classicTargets.map((name, i) => ({ id: `s${i + 1}`, name, selected: true, rank: "", gpa: "", lsat: "", tuition: "", asOf: "", sourceUrl: "", scores: {} })),
  weights: { reputation: 20, techLaw: 25, employment: 20, aid: 20, location: 15 },
  planVersion: 2,
});
let state;
try { state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaults(); } catch { state = defaults(); }
// Fill missing fields if the local schema changes while the app is being developed.
const fresh = defaults();
const storedPlanVersion = state.planVersion || 0;
for (const key of Object.keys(fresh)) if (!state[key]) state[key] = fresh[key];
if (storedPlanVersion !== fresh.planVersion) {
  const legacyTaskIds = new Set(Array.from({ length: 14 }, (_, i) => `m${i + 1}`));
  const legacyApplicationIds = new Set(["a1", "a2", "a3", "a4"]);
  const customTasks = (state.tasks || []).filter((task) => !legacyTaskIds.has(task.id));
  const customApplications = (state.applications || []).filter((item) => !legacyApplicationIds.has(item.id));
  state.tasks = [...fresh.tasks, ...customTasks];
  state.applications = [...fresh.applications, ...customApplications];
  state.planVersion = fresh.planVersion;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
state.tasks = (state.tasks || []).map((task) => ({ kind: "roadmap", ...task }));
const persist = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  saveCloudState(state).catch((error) => { console.error("Cloud save failed", error); $("modeBadge").lastChild.textContent = "雲端同步失敗"; });
};
window.jdCompassState = () => state;
let selectedYear = 1, appFilter = "all", replanDraft = [];

function toast(message) { const box = $("toast"); box.textContent = message; box.classList.add("show"); window.setTimeout(() => box.classList.remove("show"), 2300); }
function taskById(id) { return state.tasks.find((task) => task.id === id); }
function yearLabel(year) { return yearMeta[year - 1]?.label || `第 ${year} 年`; }
function priorityLabel(value) { return ({ high: "高優先", medium: "中優先", low: "低優先" })[value] || "中優先"; }
function isBlocked(task) { const dependency = task.dependencyId && taskById(task.dependencyId); return dependency && !dependency.done; }
function setView(view) {
  document.querySelectorAll(".view").forEach((el) => el.classList.toggle("active", el.id === `view-${view}`));
  document.querySelectorAll("[data-view]").forEach((el) => el.classList.toggle("active", el.dataset.view === view));
  const names = { overview: "早安，若棋", roadmap: "2027–2032 升學路線圖", applications: "申請管理", finance: "赴美留學財務規劃", schools: "學校研究與比較" };
  $("viewTitle").textContent = names[view] || "JD Compass";
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function percentComplete(tasks) { return tasks.length ? Math.round(tasks.filter((task) => task.done).length / tasks.length * 100) : 0; }
function taskMarkup(task) {
  const late = !task.done && task.dueDate && task.dueDate < iso(today);
  const dep = task.dependencyId ? taskById(task.dependencyId) : null;
  const stages = { foundation: "基礎探索", lsat: "LSAT 準備", profile: "經歷與推薦", application: "申請材料", submission: "送出申請", transition: "入學準備" };
  return `<div class="task-row"><button class="task-check ${task.done ? "checked" : ""}" data-complete="${esc(task.id)}" aria-label="切換完成狀態">${task.done ? "✓" : ""}</button><div class="task-copy"><b class="${task.done ? "done" : ""}">${esc(task.title)}${isBlocked(task) ? "　🔒" : ""}</b><small>${yearLabel(task.year)} · ${task.quarter}${task.month ? ` · ${esc(task.month)}` : ""} · ${stages[task.stage] || "升學規劃"}${dep ? ` · 前置：${esc(dep.title)}` : ""}</small></div><span class="priority ${task.priority}">${priorityLabel(task.priority)}</span><span class="task-due ${late ? "late" : ""}">${late ? "已延誤" : task.dueDate ? formatDate(task.dueDate) : yearLabel(task.year)}</span></div>`;
}
function renderOverview() {
  const open = state.tasks.filter((task) => !task.done);
  const late = open.filter((task) => task.dueDate && task.dueDate < iso(today));
  const upcoming = open.filter((task) => task.dueDate && task.dueDate >= iso(today)).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);
  const completed = state.tasks.filter((task) => task.done).length;
  const pct = percentComplete(state.tasks);
  $("routePercent").textContent = `${pct}%`; $("routeBar").style.width = `${pct}%`; $("doneCount").textContent = `${completed} 個任務完成`;
  const costs = Object.values(state.finance.costs).reduce((sum, value) => sum + Number(value || 0), 0);
  const funds = state.finance.funds.reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
  const stats = [
    ["路線任務完成", `${completed}`, "項", "↗", ""],
    ["待處理任務", `${open.length}`, "項", "☷", "gold"],
    ["需要重新安排", `${late.length}`, "項", "⟳", "red"],
    ["目標學校清單", `${state.schools.filter((school) => school.selected).length}`, "所", "⌂", "blue"],
  ];
  $("overviewStats").innerHTML = stats.map(([label, value, unit, icon, tone]) => `<article class="stat"><div class="stat-label">${label}<span class="stat-icon ${tone}">${icon}</span></div><div class="stat-value">${value}<small>${unit}</small></div></article>`).join("");
  $("budgetTotal").textContent = money(costs); $("fundingTotal").textContent = money(funds); $("fundGap").textContent = money(Math.max(0, costs - funds));
  const fundPct = costs ? Math.min(100, Math.round(funds / costs * 100)) : 0; $("fundingBar").style.width = `${fundPct}%`; $("fundingPercent").textContent = costs ? `${fundPct}%` : "待輸入預算";
  $("replanSummary").textContent = late.length ? `有 ${late.length} 項示範任務已逾期。系統可以依優先級與前置任務，提出新的日期草案；你確認後才會更新。` : "目前沒有逾期任務。計畫不需要排滿，預留空間能讓調整更從容。";
  $("delayPill").textContent = late.length ? `${late.length} 項需檢視` : "彈性規劃";
  const next = state.tasks.filter((task) => !task.done).sort((a, b) => a.year - b.year || a.quarter.localeCompare(b.quarter))[0];
  $("nextMilestone").textContent = next ? next.title : "新增你的第一個里程碑";
  $("nextMilestoneMeta").textContent = next ? `${yearLabel(next.year)} · ${next.quarter} · ${priorityLabel(next.priority)}` : "從年度目標開始";
  renderYearStrip(); renderStageDetail();
  $("upcomingTasks").innerHTML = upcoming.length ? upcoming.map(taskMarkup).join("") : open.slice(0, 5).map(taskMarkup).join("") || `<div class="empty-state">目前沒有待處理任務</div>`;
  bindTaskButtons($("upcomingTasks"));
}
function renderYearStrip() {
  $("yearStrip").innerHTML = yearMeta.map((year, index) => {
    const n = index + 1, tasks = state.tasks.filter((task) => task.year === n), status = tasks.length && tasks.every((task) => task.done) ? "done" : "";
    return `<button class="year-chip ${selectedYear === n ? "active" : ""} ${status}" data-year="${n}"><i>${n}</i><b>${esc(year.label)}</b><small>${year.short}</small></button>`;
  }).join("");
  $("yearStrip").querySelectorAll("[data-year]").forEach((button) => button.onclick = () => { selectedYear = Number(button.dataset.year); renderYearStrip(); renderStageDetail(); });
}
function renderStageDetail() {
  const meta = yearMeta[selectedYear - 1], tasks = state.tasks.filter((task) => task.year === selectedYear), progress = percentComplete(tasks);
  $("stageDetail").innerHTML = `<div class="stage-top"><b>${esc(meta.label)}｜${meta.title}</b><span>${progress}% 完成</span></div><p class="stage-desc">${meta.detail}</p><div class="stage-goals">${meta.focus.map((focus) => `<span>${esc(focus)}</span>`).join("")}</div>`;
}
function renderRoadmap() {
  $("roadmapYears").innerHTML = yearMeta.map((meta, index) => {
    const year = index + 1, tasks = state.tasks.filter((task) => task.year === year), pct = percentComplete(tasks);
    const quarters = ["Q1", "Q2", "Q3", "Q4"].map((q) => {
      const group = tasks.filter((task) => task.quarter === q);
      const labels = group.length ? group.map((task) => `<div class="mile-task"><button class="mile-check ${task.done ? "done" : ""}" data-complete="${esc(task.id)}" aria-label="切換任務完成">${task.done ? "✓" : "○"}</button><span class="${task.done ? "done" : ""}">${esc(task.title)}${task.month ? `<small>${esc(task.month)}</small>` : ""}</span><button class="mile-edit" data-edit-task="${esc(task.id)}" aria-label="編輯任務">✎</button></div>`).join("") : `<span>${esc(meta.focus[(Number(q[1]) - 1) % meta.focus.length])}</span>`;
      return `<div class="quarter"><b>${q} · ${group.filter((task) => task.done).length}/${group.length || 1} 完成</b>${labels}</div>`;
    }).join("");
    const blockedTasks = tasks.filter(isBlocked);
    return `<article class="card year-card"><div class="year-card-top"><span class="year-number ${year > 1 ? "future" : ""}">${esc(meta.label)}</span><div class="year-title"><b>${esc(meta.label)}｜${esc(meta.title)}</b><small>${esc(meta.detail)}</small></div><span class="year-progress">${pct}%</span></div><div class="quarter-grid">${quarters}</div>${blockedTasks.length ? `<div class="dep">依賴提醒：${blockedTasks.map((task) => `${esc(task.title)} 等待前置任務完成`).join("；")}</div>` : ""}</article>`;
  }).join("");
  bindTaskButtons($("roadmapYears"));
  $("roadmapYears").querySelectorAll("[data-edit-task]").forEach((button) => button.onclick = () => openTask(taskById(button.dataset.editTask)?.kind || "roadmap", taskById(button.dataset.editTask)));
}
function renderApplications() {
  const list = state.applications.filter((item) => appFilter === "all" || (appFilter === "done" ? item.done : !item.done));
  const total = state.applications.length, done = state.applications.filter((item) => item.done).length;
  $("applicationSummary").innerHTML = `<div class="app-sum"><small>申請準備項目</small><b>${total}</b></div><div class="app-sum"><small>已完成</small><b>${done}</b></div><div class="app-sum"><small>目前完成率</small><b>${total ? Math.round(done / total * 100) : 0}%</b></div>`;
  $("applicationList").innerHTML = list.length ? list.map((item) => `<div class="app-row"><div class="app-name"><b><button class="inline-check ${item.done ? "done" : ""}" data-app-done="${esc(item.id)}">${item.done ? "✓" : "○"}</button> ${esc(item.title)}</b><small>${esc(item.type)}</small></div><span class="app-school">${esc(item.school || "通用材料")}</span><span>${item.dueDate ? formatDate(item.dueDate) : "待設定"}</span><button class="app-status ${item.done ? "" : "todo"}" data-app-done="${esc(item.id)}">${item.done ? "完成" : "待處理"}</button></div>`).join("") : `<div class="empty-state">沒有符合條件的申請項目</div>`;
  $("applicationList").querySelectorAll("[data-app-done]").forEach((button) => button.onclick = () => { const item = state.applications.find((entry) => entry.id === button.dataset.appDone); if (!item) return; const linked = item.taskId && taskById(item.taskId); if (!item.done && linked && isBlocked(linked)) { toast("請先完成前置任務，再標記這一步。"); return; } item.done = !item.done; if (linked) linked.done = item.done; persist(); render(); });
}
const costLabels = { tuition: ["學費與校方費用", "逐校記錄學費及必繳費用"], living: ["生活與住宿", "住宿、餐食、交通與日常支出"], testPrep: ["LSAT 與備考", "考試費、教材與課程"], applications: ["申請費與 CAS", "各校申請費及申請服務費"], documents: ["文件與翻譯", "成績單、翻譯與寄送"], travel: ["旅行與搬遷", "訪校、搬遷與抵達費用"], insurance: ["保險與健康", "依學校要求研究保險費用"] };
function money(value) { return `US$${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}`; }
function renderFinance() {
  $("financeFields").innerHTML = Object.entries(costLabels).map(([key, [label, hint]]) => `<div class="finance-field"><label>${label}<small>${hint}</small></label><input type="number" min="0" step="100" value="${Number(state.finance.costs[key] || 0)}" data-cost="${key}" aria-label="${label}"><span>USD</span></div>`).join("");
  $("financeFields").querySelectorAll("[data-cost]").forEach((input) => input.oninput = () => { state.finance.costs[input.dataset.cost] = Number(input.value); updateFinanceTotals(); });
  $("fundingList").innerHTML = state.finance.funds.length ? state.finance.funds.map((entry) => `<div class="funding-row"><span>${entry.type === "獎學金" ? "✦" : "＋"}</span><div><b>${esc(entry.name)}</b><small>${esc(entry.type)}${entry.year ? ` · ${esc(entry.year)}` : ""}</small></div><strong>${money(entry.amount)}</strong><button class="icon-remove" data-remove-fund="${esc(entry.id)}" aria-label="移除">×</button></div>`).join("") : `<div class="empty-state">新增已知的獎學金、存款或其他資助來源</div>`;
  $("fundingList").querySelectorAll("[data-remove-fund]").forEach((button) => button.onclick = () => { state.finance.funds = state.finance.funds.filter((item) => item.id !== button.dataset.removeFund); persist(); renderFinance(); renderOverview(); });
  updateFinanceTotals();
}
function updateFinanceTotals() {
  const total = Object.values(state.finance.costs).reduce((sum, value) => sum + Number(value || 0), 0), funds = state.finance.funds.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  $("financeGrandTotal").textContent = money(total); $("fundGap").textContent = money(Math.max(0, total - funds));
}
const weightMeta = [["reputation", "學術聲譽"], ["techLaw", "科技法與國際法資源"], ["employment", "就業成果"], ["aid", "獎學金與助學資源"], ["location", "地理位置與生活環境"]];
function schoolScore(school) {
  const scored = weightMeta.filter(([key]) => Number.isFinite(Number(school.scores?.[key])) && school.scores[key] !== "");
  const weightSum = scored.reduce((sum, [key]) => sum + Number(state.weights[key] || 0), 0);
  return weightSum ? scored.reduce((sum, [key]) => sum + Number(school.scores[key]) * Number(state.weights[key] || 0), 0) / weightSum : null;
}
function renderSchools() {
  const selected = state.schools.filter((school) => school.selected); $("schoolCount").textContent = `${selected.length} 所目標校`;
  $("schoolNavCount").textContent = selected.length;
  $("schoolList").innerHTML = state.schools.length ? state.schools.map((school) => { const score = schoolScore(school); return `<div class="school-row"><input class="school-check" type="checkbox" data-school-selected="${esc(school.id)}" ${school.selected ? "checked" : ""} aria-label="選為目標校"><div><b>${esc(school.name)}</b><small>${school.rank ? `排名 ${esc(school.rank)}` : "排名待以申請年度來源更新"}${school.asOf ? ` · 資料年度 ${esc(school.asOf)}` : ""}</small>${school.sourceUrl ? `<small><a href="${esc(school.sourceUrl)}" target="_blank" rel="noreferrer">查看資料來源 ↗</a></small>` : ""}</div><span class="school-score">${score === null ? "待評分" : `${score.toFixed(1)} / 5`}</span><button class="icon-remove" data-edit-school="${esc(school.id)}" aria-label="編輯學校資料">✎</button></div>`; }).join("") : `<div class="empty-state">新增第一所目標學校</div>`;
  $("schoolList").querySelectorAll("[data-school-selected]").forEach((input) => input.onchange = () => { const s = state.schools.find((item) => item.id === input.dataset.schoolSelected); s.selected = input.checked; persist(); renderSchools(); renderOverview(); });
  $("schoolList").querySelectorAll("[data-edit-school]").forEach((button) => button.onclick = () => openSchool(state.schools.find((item) => item.id === button.dataset.editSchool)));
  $("weightInputs").innerHTML = weightMeta.map(([key, label]) => `<div class="weight-row"><label for="w-${key}">${label}</label><input id="w-${key}" type="range" min="0" max="50" step="1" value="${Number(state.weights[key] || 0)}" data-weight="${key}"><b><span data-weight-label="${key}">${Number(state.weights[key] || 0)}</span>%</b></div>`).join("");
  $("weightInputs").querySelectorAll("[data-weight]").forEach((input) => input.oninput = () => { state.weights[input.dataset.weight] = Number(input.value); $("weightInputs").querySelector(`[data-weight-label="${input.dataset.weight}"]`).textContent = input.value; persist(); renderSchools(); });
}
function render() { renderOverview(); renderRoadmap(); renderApplications(); renderFinance(); renderSchools(); }
function bindTaskButtons(container) {
  container.querySelectorAll("[data-complete]").forEach((button) => button.onclick = () => { const task = taskById(button.dataset.complete); if (!task) return; if (!task.done && isBlocked(task)) { toast("請先完成前置任務，再標記這一步。"); return; } task.done = !task.done; persist(); render(); toast(task.done ? "完成一小步，做得好！" : "已重新開啟任務"); });
}
function openTask(kind = "roadmap", task = null) {
  $("taskForm").reset(); $("taskModalTitle").textContent = task ? "編輯任務" : kind === "application" ? "新增申請任務" : "新增年度任務";
  $("taskYear").innerHTML = yearMeta.map((year, index) => `<option value="${index + 1}">${esc(year.label)}｜${esc(year.title)}</option>`).join("");
  $("taskYear").value = task?.year || selectedYear; $("taskTitle").value = task?.title || ""; $("taskQuarter").value = task?.quarter || "Q1"; $("taskMonth").value = task?.month || ""; $("taskDue").value = task?.dueDate || ""; $("taskPriority").value = task?.priority || "medium"; $("taskStage").value = task?.stage || (kind === "application" ? "application" : "foundation");
  $("taskDependency").innerHTML = `<option value="">無</option>` + state.tasks.filter((item) => item.id !== task?.id).map((item) => `<option value="${esc(item.id)}">${yearLabel(item.year)} · ${esc(item.title)}</option>`).join("");
  $("taskDependency").value = task?.dependencyId || ""; $("taskForm").dataset.editId = task?.id || ""; $("taskForm").dataset.kind = task?.kind || kind; $("modalBack").classList.add("open"); $("taskTitle").focus();
  $("taskSchool").innerHTML = `<option>通用材料</option>` + state.schools.filter((school) => school.selected).map((school) => `<option>${esc(school.name)}</option>`).join(""); $("taskSchool").value = task?.school || "通用材料";
}
function closeTaskModal() { $("modalBack").classList.remove("open"); }
$("taskForm").onsubmit = (event) => {
  event.preventDefault(); const id = $("taskForm").dataset.editId, existing = taskById(id);
  const task = { id: id || crypto.randomUUID(), title: $("taskTitle").value.trim(), year: Number($("taskYear").value), quarter: $("taskQuarter").value, month: $("taskMonth").value, dueDate: $("taskDue").value, priority: $("taskPriority").value, stage: $("taskStage").value, dependencyId: $("taskDependency").value, school: $("taskSchool").value, done: existing?.done || false, kind: $("taskForm").dataset.kind || "roadmap" };
  if (existing) Object.assign(existing, task); else state.tasks.push(task);
  if (task.kind === "application" && !state.applications.some((item) => item.taskId === task.id)) state.applications.push({ id: crypto.randomUUID(), title: task.title, school: task.school, type: "申請準備", dueDate: task.dueDate, taskId: task.id, done: task.done });
  const linkedApp = state.applications.find((item) => item.taskId === task.id); if (linkedApp) { linkedApp.title = task.title; linkedApp.dueDate = task.dueDate; linkedApp.school = task.school; }
  persist(); closeTaskModal(); render(); toast(existing ? "任務已更新" : "已新增任務");
};

function businessDay(date) { const d = new Date(date); while ([0, 6].includes(d.getDay())) d.setDate(d.getDate() + 1); return d; }
function makeReplanDraft() {
  const late = state.tasks.filter((task) => !task.done && task.dueDate && task.dueDate < iso(today)).sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.priority] - { high: 0, medium: 1, low: 2 }[b.priority]));
  let cursor = addDays(today, 1);
  replanDraft = late.map((task) => {
    let start = businessDay(cursor);
    const dep = task.dependencyId && taskById(task.dependencyId);
    if (dep && !dep.done && dep.dueDate && dep.dueDate >= iso(start)) start = businessDay(addDays(new Date(`${dep.dueDate}T00:00:00`), 1));
    const newDate = iso(start); cursor = addDays(start, 1);
    return { id: task.id, oldDate: task.dueDate, newDate, reason: isBlocked(task) ? `先完成前置任務「${dep?.title || "前置步驟"}」，再安排此任務。` : `${priorityLabel(task.priority)}，移至下一個工作日；保留一天緩衝。` };
  });
  $("replanList").innerHTML = replanDraft.length ? replanDraft.map((item) => { const task = taskById(item.id); return `<div class="replan-row"><div><b>${esc(task.title)}</b><small>${formatDate(item.oldDate)} → ${formatDate(item.newDate)}<br>${esc(item.reason)}</small></div><span>待你確認</span></div>`; }).join("") : `<div class="empty-state">沒有逾期任務。你可以新增任務，或繼續照原計畫前進。</div>`;
  $("applyReplan").disabled = !replanDraft.length; $("replanBack").classList.add("open");
}
$("applyReplan").onclick = () => { replanDraft.forEach((item) => { const task = taskById(item.id); if (task) task.dueDate = item.newDate; }); persist(); $("replanBack").classList.remove("open"); render(); toast("已套用日期草案；你仍可再次調整。"); };

function simpleDialog(title, fields, onSave) {
  $("simpleTitle").textContent = title; $("simpleFields").innerHTML = fields.map((field) => `<label class="field ${field.full ? "full" : ""}">${field.label}${field.options ? `<select name="${field.key}">${field.options.map((option) => `<option>${esc(option)}</option>`).join("")}</select>` : field.type === "textarea" ? `<textarea name="${field.key}" placeholder="${esc(field.placeholder || "")}"></textarea>` : `<input name="${field.key}" ${field.type ? `type="${field.type}"` : ""} ${field.required ? "required" : ""} ${field.placeholder ? `placeholder="${esc(field.placeholder)}"` : ""} ${field.min !== undefined ? `min="${field.min}"` : ""}>`}</label>`).join("");
  $("simpleBack").classList.add("open"); $("simpleForm").onsubmit = (event) => { event.preventDefault(); const formData = Object.fromEntries(new FormData(event.currentTarget).entries()); onSave(formData); $("simpleBack").classList.remove("open"); event.currentTarget.reset(); render(); };
}
function openSchool(school = null) {
  const fields = [
    { key: "name", label: "學校名稱", required: true, placeholder: "例如：Yale Law School", full: true },
    { key: "rank", label: "年度排名（選填）", placeholder: "填數字並註明年度" }, { key: "asOf", label: "招生資料年度", placeholder: "例如：2025" },
    { key: "gpa", label: "GPA 中位數（選填）", placeholder: "需記錄年份" }, { key: "lsat", label: "LSAT 中位數（選填）", placeholder: "需記錄年份" },
    { key: "tuition", label: "年度學費（USD）", type: "number", min: 0 }, { key: "sourceUrl", label: "主要來源網址", placeholder: "官方報告或 ABA 509", full:true },
    { key: "scoreReputation", label: "學術聲譽評分（0–5）", type: "number", min: 0 }, { key: "scoreTechLaw", label: "科技法／國際法資源評分（0–5）", type: "number", min: 0 },
    { key: "scoreEmployment", label: "就業成果評分（0–5）", type: "number", min: 0 }, { key: "scoreAid", label: "獎學金機會評分（0–5）", type: "number", min: 0 },
    { key: "scoreLocation", label: "地理／生活環境評分（0–5）", type: "number", min: 0 },
    { key: "curriculum", label: "Curriculum｜JD 課程特色", type: "textarea", placeholder: "記錄課程路徑、診所或跨領域資源", full: true },
    { key: "specialization", label: "Specialization｜科技法、國際法、智慧財產權", type: "textarea", placeholder: "記錄研究中心、課程與師資線索", full: true },
    { key: "career", label: "Career｜就業與職涯觀察", type: "textarea", placeholder: "記錄就業報告、律所／企業方向", full: true },
    { key: "financialAid", label: "Financial Aid｜學費、獎學金、助學金", type: "textarea", placeholder: "記錄資助條件與來源", full: true },
    { key: "applicationInfo", label: "Application｜截止日與 Essay 要求", type: "textarea", placeholder: "記錄申請週期、文件與截止日", full: true },
    { key: "culture", label: "Culture｜文化、地點與生活成本", type: "textarea", placeholder: "記錄校園文化與生活環境", full: true },
  ];
  simpleDialog(school ? "更新學校研究資料" : "新增目標學校", fields, (form) => {
    const scores = { ...school?.scores, reputation: form.scoreReputation || "", techLaw: form.scoreTechLaw || "", employment: form.scoreEmployment || "", aid: form.scoreAid || "", location: form.scoreLocation || "" };
    for (const key of ["scoreReputation", "scoreTechLaw", "scoreEmployment", "scoreAid", "scoreLocation"]) delete form[key];
    if (school) Object.assign(school, form, { scores }); else state.schools.push({ id: crypto.randomUUID(), selected: true, scores, ...form });
    toast("學校資料已儲存");
  });
  $("simpleForm").onsubmit = (event) => {
    event.preventDefault(); const form = Object.fromEntries(new FormData(event.currentTarget).entries());
    const scores = { ...school?.scores, reputation: form.scoreReputation || "", techLaw: form.scoreTechLaw || "", employment: form.scoreEmployment || "", aid: form.scoreAid || "", location: form.scoreLocation || "" };
    for (const key of ["scoreReputation", "scoreTechLaw", "scoreEmployment", "scoreAid", "scoreLocation"]) delete form[key];
    if (school) Object.assign(school, form, { scores }); else state.schools.push({ id: crypto.randomUUID(), selected: true, scores, ...form });
    persist(); $("simpleBack").classList.remove("open"); render(); toast("學校資料已儲存");
  };
  if (school) {
    const values = { ...school, scoreReputation: school.scores?.reputation, scoreTechLaw: school.scores?.techLaw, scoreEmployment: school.scores?.employment, scoreAid: school.scores?.aid, scoreLocation: school.scores?.location };
    for (const [key, value] of Object.entries(values)) { const field = $("simpleFields").querySelector(`[name="${key}"]`); if (field) field.value = value ?? ""; }
  }
}
$("addFunding").onclick = () => simpleDialog("新增資金來源", [
  { key: "name", label: "來源名稱", required: true, placeholder: "例如：學校獎學金" },
  { key: "type", label: "來源類型", options: ["獎學金", "個人存款", "其他資助"] },
  { key: "amount", label: "金額（USD）", type: "number", min: 0, required: true }, { key: "year", label: "適用年度（選填）", placeholder: "例如：第 5 年" },
], (form) => { state.finance.funds.push({ id: crypto.randomUUID(), ...form, amount: Number(form.amount || 0) }); persist(); toast("已新增資金來源"); });
$("addSchool").onclick = () => openSchool();
$("saveFinance").onclick = () => { persist(); renderOverview(); toast("預算已儲存到此瀏覽器"); };
$("resetWeights").onclick = () => { state.weights = defaults().weights; persist(); renderSchools(); toast("已重設比較權重"); };

// App navigation and actions.
document.querySelectorAll("[data-view]").forEach((button) => button.onclick = () => setView(button.dataset.view));
document.querySelectorAll("[data-goto]").forEach((button) => button.onclick = () => setView(button.dataset.goto));
$("addTaskTop").onclick = $("addRoadmapTask").onclick = () => openTask("roadmap");
$("addAppTask").onclick = () => openTask("application");
$("openReplan").onclick = $("openReplan2").onclick = $("roadmapReplan").onclick = makeReplanDraft;
$("closeTask").onclick = $("cancelTask").onclick = () => $("modalBack").classList.remove("open");
$("closeReplan").onclick = $("dismissReplan").onclick = () => $("replanBack").classList.remove("open");
$("closeSimple").onclick = $("cancelSimple").onclick = () => $("simpleBack").classList.remove("open");
$("modalBack").onclick = (event) => { if (event.target === $("modalBack")) $("modalBack").classList.remove("open"); };
$("replanBack").onclick = (event) => { if (event.target === $("replanBack")) $("replanBack").classList.remove("open"); };
$("simpleBack").onclick = (event) => { if (event.target === $("simpleBack")) $("simpleBack").classList.remove("open"); };
document.querySelectorAll("[data-app-filter]").forEach((button) => button.onclick = () => { appFilter = button.dataset.appFilter; document.querySelectorAll("[data-app-filter]").forEach((el) => el.classList.toggle("active", el === button)); renderApplications(); });
$("exportBtn").onclick = () => { const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "jd-compass-backup.json"; link.click(); URL.revokeObjectURL(link.href); toast("已匯出本機備份"); };
document.addEventListener("keydown", (event) => { if (event.key === "Escape") document.querySelectorAll(".modal-back.open").forEach((modal) => modal.classList.remove("open")); });
function updateAuthStatus(status) {
  const badge = $("modeBadge");
  badge.innerHTML = `<i></i>${esc(status.text)}`;
  const user = status.user;
  $("authButton").textContent = user ? "登出" : hasFirebaseConfig() ? "Google 登入" : "設定 Firebase";
  if (user?.displayName) document.querySelector(".user-row b").textContent = user.displayName;
  if (user?.displayName) document.querySelector(".user-avatar").textContent = user.displayName.slice(0, 1);
}
$("authButton").onclick = async () => {
  if (!hasFirebaseConfig()) { toast("先建立 Firebase 專案，再填入 firebase-config.js"); return; }
  try { if (signedInUser()) await signOut(); else await signInWithGoogle(); }
  catch (error) { console.error(error); toast(error.message || "登入失敗，請檢查 Firebase 設定"); }
};
startCloudSync({
  onStatus: updateAuthStatus,
  onState: (cloudState) => {
    state = { ...defaults(), ...cloudState };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); render(); toast("已載入你的雲端資料");
  },
});
render();
