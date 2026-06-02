# nhi-data

| 項目                                                  | 完成     |
| ----------------------------------------------------- | -------- |
| 第一項 尿液檢查 Urine Test                            | &#x2705; |
| 第二項 糞便檢查 Stool Test                            | &#x2705; |
| 第三項 血液學檢查Hematology Test                      | &#x2705; |
| 第四項 生化學檢查 Biochemistry Examination            | &#x2705; |
| 第五項 輸血前檢查 Pre-tranfusion Examination          | &#x2705; |
| 第六項 免疫學檢查Immunology Examination               | &#x2705; |
| 第七項 細菌學與黴菌檢查Bacteriology & Fumgus Test     | &#x2705; |
| 第八項 病毒學檢查Virology Examination                 | &#x2705; |
| 第九項 細胞學檢查Cytology Examination                 | &#x2705; |
| 第十項 穿剌液採取液檢查Fluid Examination              | &#x2705; |
| 第十一項 呼吸機能檢查Respiratory Function Examination | &#x2705; |
| 第十二項 循環機能檢查Circulative Function Examination |          |
| 第十三項 超音波檢查Sonography                         |          |
| 第十四項 神經系統檢查Neurological Test                |          |
| 第十五項 泌尿系統檢查 Urinology Test                  |          |
| 第十六項 耳鼻喉系統檢查E.N.T. Examination             |          |
| 第十六項 耳鼻喉系統檢查E.N.T. Examination             |          |
| 第十七項 眼部檢查Ophthalmology Examination            |          |
| 第十八項 負荷試驗Loading Test                         |          |
| 第十九項 病理組織檢查Specimen Examination             |          |
| 第二十項 核子醫學檢查Radioisotope Scanning            |          |
| 第二十一項 內視鏡檢查Endoscopy Examination            |          |
| 第二十二項 診斷穿剌 Diagnostic Puncture               |          |
| 第二十三項 過敏免疫檢查Allergy Immunologic Test       |          |
| 第二十四項 伴隨式診斷Companion Diagnostics            |          |
| 第二十五項 次世代基因定序 Next Generation Sequencing  |          |
| 第二十六項 其他檢查Other Test                         |          |

## 資料來源

資料皆整理自衛生福利部中央健康保險署（NHI）公告之**醫療服務給付項目及支付標準**，分為兩個來源：

- **JSON 代碼定義**（[`LaboratoryExamination/`](LaboratoryExamination/)）
  來自[全民健康保險醫療服務給付項目及支付標準](https://www.nhi.gov.tw/ch/lp-3778-1.html)之「支付標準壓縮檔（NHI Fee Schedule）(.doc)（115.04.01 生效）（115.05.06 更新）」，
  其中的「2-2-1 第二部第二章第一節 檢查-115.04.01.doc」。

- **export-tool 比對用的支付標準表**（ODS）
  來自[衛生福利部中央健康保險署 - 資料開放平台 - 資料目錄 - 資料集 醫療服務給付項目及支付標準](https://info.nhi.gov.tw/IODE0000/IODE0000S09?id=116)（即 `A21030000I-D20003-004.ods`）。

[`LaboratoryExamination/`](LaboratoryExamination/) 內每個 JSON 對應上表的一個檢查大類，結構如下：

```json
{
  "name": "尿液檢查",              // 中文名稱
  "nameEng": "Urine Test",        // 英文名稱
  "description": "(06001-06513)", // 代碼範圍 / 子分類說明
  "items": ["06001C", "06002C"]   // 該類別所有診療項目代碼（含 B/C 支付級別後綴）
}
```

## export-tool：代碼比對匯出工具

[`export-tool/app.js`](export-tool/app.js) 會用上述 JSON 的 `items` 過濾官方支付標準表，逐類別輸出對照 CSV（代碼、中英文名稱）。

### 使用前需要準備

1. **下載官方 ODS 原始檔**
   到[官方頁面](https://info.nhi.gov.tw/IODE0000/IODE0000S09?id=116)下載 ODS 檔（即 `A21030000I-D20003-004.ods`），放到 `export-tool/` 資料夾下。
   > ODS 原始檔與產出的 CSV 已列入 [`.gitignore`](.gitignore)，不會進版控，需自行下載。

2. **在 `app.js` 設定區填入檔名**（檔案開頭 ①「設定區」）
   - `ODS_FILE`：你下載的 ODS 檔名
   - `ODS_SHEET`：工作表（`0` = 第一張）
   - `KEY_COLUMN`：比對用的欄位名（欄位名稱會自動移除換行/空白，例如 ODS 標題「診療項目↵代碼」直接寫成 `診療項目代碼`）
   - `OUTPUT_COLUMNS`：要輸出的欄位（空陣列 `[]` 代表全部）

### 安裝與執行

```bash
cd export-tool
npm install        # 安裝相依套件（xlsx）
node app.js        # 讀取 ../LaboratoryExamination 下全部 JSON，逐一輸出同名 CSV
```

執行後會在 `export-tool/` 產生 `UrineTest.csv`、`HematologyTest.csv` 等對照檔（含 UTF-8 BOM，Excel 開啟中文不亂碼）。
