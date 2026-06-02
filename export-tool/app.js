/**
 * ODS 比對工具：用 JSON items 過濾 ODS 資料，輸出 CSV
 *
 * 安裝套件：
 *   npm install xlsx
 *
 * 執行：
 *   node app.js
 */

const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

// ─────────────────────────────────────────────
// ① 設定區：依你的實際情況修改這裡
// ─────────────────────────────────────────────

const ODS_FILE = "A21030000I-D20003-004.ods";       // ODS 檔案路徑
const ODS_SHEET = 0;                     // 工作表：0=第一張，或填名稱如 "Sheet1"

// 注意：欄位名稱會先「正規化」（移除換行與空白）再比對，
//       例如 ODS 標題「診療項目\n代碼」→ 寫成「診療項目代碼」即可。
const KEY_COLUMN = "診療項目代碼";       // ← 用來比對的欄位名稱

const OUTPUT_COLUMNS = [                 // ← 要輸出的欄位（空陣列 [] 代表全部欄位）
  "診療項目代碼",
  "中文項目名稱",
  "英文項目名稱",
];

const JSON_DIR = path.join(__dirname, "..", "LaboratoryExamination"); // ← 要讀取的 JSON 資料夾
const OUTPUT_DIR = __dirname;            // ← CSV 輸出資料夾（預設＝本工具所在資料夾）

// ─────────────────────────────────────────────
// ② 主程式（通常不需要修改）
// ─────────────────────────────────────────────

// 正規化欄位名稱：移除換行、Tab 與所有空白
// （ODS 標題常含換行，例如「診療項目\n代碼」→「診療項目代碼」）
function normalizeKey(key) {
  return String(key).replace(/\s+/g, "");
}

// 讀取單一 JSON 檔，比對後輸出同名 CSV
function processJson(jsonPath, rows) {
  const JSON_DATA = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));

  if (!Array.isArray(JSON_DATA.items)) {
    console.log(`  ⚠ 略過（無 items 陣列）：${path.basename(jsonPath)}`);
    return;
  }

  console.log(`讀取 JSON：${path.basename(jsonPath)}`);
  console.log(`  → 類別：${JSON_DATA.name}（${JSON_DATA.nameEng}）`);

  // 自動產生同名 CSV（UrineTest.json → UrineTest.csv）
  const OUTPUT_CSV = path.join(OUTPUT_DIR, path.basename(jsonPath, ".json") + ".csv");

  // 建立 Set（O(1) 查找）
  const itemSet = new Set(JSON_DATA.items);
  console.log(`  → JSON items 共 ${itemSet.size} 個代碼`);

  // 比對：只保留 KEY_COLUMN 在 itemSet 中的列
  const matched = rows.filter(row => itemSet.has(String(row[KEY_COLUMN]).trim()));
  console.log(`  → 比對到 ${matched.length} 列`);

  // 選擇輸出欄位
  const finalRows = OUTPUT_COLUMNS.length > 0
    ? matched.map(row => {
        const obj = {};
        OUTPUT_COLUMNS.forEach(col => { obj[col] = row[col] ?? ""; });
        return obj;
      })
    : matched;

  // 輸出 CSV（XLSX 已自帶 UTF-8 BOM，Excel 開啟中文不會亂碼）
  const newWorkbook = XLSX.utils.book_new();
  const newSheet = XLSX.utils.json_to_sheet(finalRows);
  XLSX.utils.book_append_sheet(newWorkbook, newSheet, "result");
  XLSX.writeFile(newWorkbook, OUTPUT_CSV, { bookType: "csv", type: "file" });

  console.log(`  → 已輸出：${path.basename(OUTPUT_CSV)}`);
}

function main() {
  // 讀取 ODS（只讀一次，所有 JSON 共用）
  console.log(`讀取 ODS：${ODS_FILE}`);
  const workbook = XLSX.readFile(ODS_FILE, { type: "file", cellText: true, cellDates: true });

  // 選擇工作表
  const sheetName = typeof ODS_SHEET === "number"
    ? workbook.SheetNames[ODS_SHEET]
    : ODS_SHEET;
  const sheet = workbook.Sheets[sheetName];

  // 轉成 JSON（每列是一個物件，key 為標題列的值）
  const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: "" , raw: false });

  // 正規化每列：key 移除換行與空白；值去除頭尾空白（ODS 來源常有填充空白）
  const rows = rawRows.map(row => {
    const obj = {};
    for (const [k, v] of Object.entries(row)) {
      obj[normalizeKey(k)] = typeof v === "string" ? v.trim() : v;
    }
    return obj;
  });
  console.log(`  → 共 ${rows.length} 列，欄位：${Object.keys(rows[0] || {}).join(", ")}`);

  // 列出資料夾下所有 .json 檔
  const jsonFiles = fs.readdirSync(JSON_DIR)
    .filter(f => f.toLowerCase().endsWith(".json"))
    .sort();
  console.log(`\n找到 ${jsonFiles.length} 個 JSON 檔於：${JSON_DIR}\n`);

  // 逐一處理
  for (const file of jsonFiles) {
    processJson(path.join(JSON_DIR, file), rows);
  }

  console.log(`\n全部完成，共處理 ${jsonFiles.length} 個檔案。`);
}

main();
