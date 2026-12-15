# JD Compass

JD Compass is a personal planning app for the 2027–2032 path: take the NTU Graduate Institute of Law and Interdisciplinary Studies entrance exam in 2027, retake in 2028 if needed, study from 2028 through 2032, then choose between applying to Yale Law's LLM program and working to fund a U.S. JD. It keeps both 2032 options visible so the user can decide based on admission requirements, finances, and goals.

## What works in this milestone

- Calendar-year roadmap from 2027 through 2032 with exam/retake contingency, graduate study milestones, two U.S. law school pathways, quarterly tasks, progress, priorities, and prerequisite links.
- Application checklist for essays, recommendation letters, transcripts, and school-specific tasks.
- Budget calculator for tuition, living costs, LSAT preparation, applications, documents, travel, and insurance; funding sources can be added.
- Editable law-school research list with admission metrics, curriculum and specialization notes, employment, financial aid, application requirements, culture, source URL, and data year.
- User-defined comparison weights and a weighted fit score after ratings are entered.
- A rescheduling preview for overdue tasks. It proposes new dates first; the user chooses whether to apply them.
- Local browser storage and JSON backup export.
- Optional Firebase Authentication and Firestore synchronization after the Firebase project is configured.

School names are an editable starter list. T14 is a colloquial label, not a permanent official set. Ranking and admissions data are intentionally blank until they are researched for the intended application cycle and recorded with a source and data year.

## Run the app locally

The app uses JavaScript modules, so serve this folder over HTTP instead of opening `index.html` with `file://`.

```bash
python3 -m http.server 8765
```

Then open <http://127.0.0.1:8765>.

## Learning map

1. `index.html` defines the screens, forms, navigation, and dialog structure.
2. `styles.css` controls desktop and mobile layout.
3. `app.js` defines the data model, screen rendering, task dependencies, progress calculations, and confirmed rescheduling flow.
4. `data-service.js` contains the Firebase web client integration.
5. `firebase-config.js` contains the Firebase Web App configuration placeholder.
6. `firestore.rules` restricts a signed-in user to that user's workspace document.

The demo state is saved under the browser's `jd-compass-v1` localStorage key. Export a JSON backup from the arrow control in the sidebar before clearing browser storage.

## APP 操作過程（報告與展示）

1. 開啟首頁「總覽」，查看 2027–2032 路線完成率、下一個里程碑、待處理任務與赴美財務摘要。
2. 進入「2027–2032 升學路線圖」，逐年查看首考、未錄取時法務工作與再考、2028–2032 科法所修業，以及 2032 Yale LLM／工作存款後申請 JD 兩條路徑。新增任務時可選年度、季度、月份、日期、優先級及前置任務；未錄取備案屬條件式任務，若不適用可標記完成略過。
3. 在總覽按「檢視重排建議」，查看逾期任務的新日期和理由。按「確認並套用」才會更改日期；按關閉則保留原排程。
4. 進入「申請管理」，追蹤 Personal Statement、推薦信、成績單與學校 Essay。也可新增申請任務，並在清單中篩選待處理或已完成項目。
5. 進入「財務規劃」，輸入學費、生活費、LSAT、申請、文件、旅行和保險預算，再新增獎學金／存款等資金來源，查看資金缺口。
6. 進入「學校比較」，新增或編輯學校研究資料，記錄招生年度、官方來源、JD 課程、專長、就業、資助、申請要求與校園文化。拖動權重設定後，依 0–5 分評分計算加權適配分數。示範名單未預填招生統計；填入時請附年度和來源。
7. 按側邊欄匯出圖示下載 JSON 備份。資料預設留在目前瀏覽器；如要跨裝置同步，需先完成下一節的 Firebase 設定。

## 這個版本如何組成

按以下順序閱讀與修改，適合逐步學習：先調整 `index.html` 的畫面與表單，再到 `styles.css` 調整版面，接著在 `app.js` 修改互動與資料流程，最後理解 `data-service.js`、Firebase 設定和安全規則。每次先改一個小功能，在本機瀏覽器操作確認，再進入下一項。這份原型目前使用瀏覽器本機儲存；Firebase 和 GitHub Pages 是部署／同步步驟，必須完成帳號設定後才會啟用。

## Connect Firebase (next setup step)

1. Create a Firebase project and register a Web App in Firebase Console.
2. Enable Google as a sign-in provider in Firebase Authentication.
3. Create a Cloud Firestore database and publish `firestore.rules`.
4. Add the Firebase Web App values (`apiKey`, `authDomain`, `projectId`, and `appId`) to `firebase-config.js`.
5. Add the eventual GitHub Pages host, for example `jochitseng104.github.io`, to Authentication's authorized domains.
6. Reload the app and use **Google 登入**. After signing in, the workspace is stored at `users/{uid}/appData/jdCompass`.

The Firebase Web App configuration identifies the browser app; it is not a place for private model API keys. Firestore Security Rules enforce per-user access. Never replace them with public read/write rules. The current workspace is stored as one compact document per user to keep this class project simple; move large growing lists to separate collections if the data grows.

The current rescheduler is a local rule-based preview, not a connected AI model. A real AI integration would require an approved server-side Firebase Function; model credentials must stay on that server. Confirm course approval and API budget before adding it.

## One-week delivery plan

- **Day 1:** confirm the 2027–2032 exam, graduate study, and LLM/JD pathway timeline.
- **Day 2:** finish roadmap tasks, prerequisites, progress, and rescheduling interactions.
- **Day 3:** finish application checklist and finance calculator.
- **Day 4:** research a few priority schools and record year/source/URL; enter personal comparison weights.
- **Day 5:** create Firebase project, enable Google sign-in, configure Firestore rules and client settings.
- **Day 6:** verify the app operations in the browser, prepare an operation walkthrough and screenshots.
- **Day 7:** publish the static site with GitHub Pages, verify the live URL, and finish the report.

## Report links

- GitHub repository: <https://github.com/jochitseng104/Project-1->
- GitHub Pages URL after Pages is enabled and the first deployment succeeds: <https://jochitseng104.github.io/Project-1-/>
- Pages is not active yet. In the repository, open **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, and save. Wait for the Pages deployment to succeed before reporting the Pages URL as live.

## Research sources to use in the app

- [ABA Required Disclosures](https://www.abarequireddisclosures.org/) for Standard 509 admission, tuition, and related school disclosures.
- [ABA statistics and disclosure reports](https://www.americanbar.org/groups/legal_education/accreditation/statistics/) for official report indexes.
- Each school's official JD admissions, curriculum, employment, and financial-aid pages for requirements that are not in Standard 509.
