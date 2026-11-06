from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.section import WD_SECTION
from pathlib import Path

OUT = Path('PRD_個人行程與任務管理系統.docx')
doc = Document()
sec = doc.sections[0]
sec.top_margin = Inches(.72); sec.bottom_margin = Inches(.72); sec.left_margin = Inches(.78); sec.right_margin = Inches(.78)

# Typography
styles = doc.styles
for sty_name in ['Normal','Title','Heading 1','Heading 2','Heading 3']:
    sty=styles[sty_name]
    sty.font.name='Microsoft JhengHei'
    sty._element.rPr.rFonts.set(qn('w:eastAsia'),'Microsoft JhengHei')
styles['Normal'].font.size=Pt(10.5); styles['Normal'].font.color.rgb=RGBColor(43,54,67)
styles['Normal'].paragraph_format.space_after=Pt(5)
styles['Title'].font.size=Pt(25); styles['Title'].font.bold=True; styles['Title'].font.color.rgb=RGBColor(0,0,0)
styles['Title'].paragraph_format.space_after=Pt(5)
for n,size in [('Heading 1',16),('Heading 2',12.5),('Heading 3',11)]:
    s=styles[n];s.font.size=Pt(size);s.font.bold=True;s.font.color.rgb=RGBColor(0,0,0);s.paragraph_format.space_before=Pt(12);s.paragraph_format.space_after=Pt(5)

def shade(cell,fill):
    tcPr=cell._tc.get_or_add_tcPr(); shd=OxmlElement('w:shd');shd.set(qn('w:fill'),fill);tcPr.append(shd)
def set_cell_margins(cell,top=95,start=110,bottom=95,end=110):
    tc=cell._tc;tcPr=tc.get_or_add_tcPr();m=OxmlElement('w:tcMar')
    for k,v in [('top',top),('start',start),('bottom',bottom),('end',end)]:
        node=OxmlElement('w:'+k);node.set(qn('w:w'),str(v));node.set(qn('w:type'),'dxa');m.append(node)
    tcPr.append(m)
def borders(table):
    tblPr=table._tbl.tblPr; bd=OxmlElement('w:tblBorders')
    for edge in ('top','left','bottom','right','insideH','insideV'):
        e=OxmlElement('w:'+edge);e.set(qn('w:val'),'single');e.set(qn('w:sz'),'4');e.set(qn('w:color'),'D9DEE3');bd.append(e)
    tblPr.append(bd)
def table(headers, rows, widths=None):
    t=doc.add_table(rows=1, cols=len(headers));t.alignment=WD_TABLE_ALIGNMENT.CENTER;t.autofit=False
    if widths:
        for c,w in zip(t.columns,widths): c.width= Inches(w)
    for i,h in enumerate(headers):
        c=t.rows[0].cells[i];c.text=h;shade(c,'243B53');c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER;set_cell_margins(c)
        for p in c.paragraphs:
            for r in p.runs:r.font.bold=True;r.font.color.rgb=RGBColor(255,255,255);r.font.size=Pt(9.5)
    for ridx,row in enumerate(rows):
        cells=t.add_row().cells
        for i,val in enumerate(row):
            cells[i].text=str(val);cells[i].vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER;set_cell_margins(cells[i])
            if ridx%2: shade(cells[i],'F3F6F8')
            for p in cells[i].paragraphs:
                p.paragraph_format.space_after=Pt(1)
                for r in p.runs:r.font.size=Pt(9.2)
    borders(t);doc.add_paragraph().paragraph_format.space_after=Pt(1)
    return t
def para(text='',bold_prefix=None):
    p=doc.add_paragraph()
    if bold_prefix and text.startswith(bold_prefix):
        p.add_run(bold_prefix).bold=True;p.add_run(text[len(bold_prefix):])
    else:p.add_run(text)
    return p
def bullets(items):
    for x in items:
        p=doc.add_paragraph(style='List Bullet');p.paragraph_format.space_after=Pt(2);p.add_run(x)
def numbered(items):
    for x in items:
        p=doc.add_paragraph(style='List Number');p.paragraph_format.space_after=Pt(2);p.add_run(x)

# Cover/title block
t=doc.add_paragraph(style='Title');t.add_run('個人行程與任務管理系統')
p=doc.add_paragraph();p.paragraph_format.space_after=Pt(14);r=p.add_run('產品需求文件（PRD）｜初版需求草案');r.font.size=Pt(12);r.font.color.rgb=RGBColor(93,111,129)
table(['文件資訊','內容'],[
('版本 / 狀態','v0.1｜初步需求草案，待使用者驗證'),
('更新日期','2026 年 10 月 30 日'),
('產品定位','供單一使用者管理個人行程與任務的跨裝置系統'),
('主要使用環境','桌面電腦優先；手機支援響應式操作'),
], [1.45,5.65])
para('本文件根據需求訪談初步整理，說明產品目標、使用者需求、核心功能與驗收條件。已確認的需求與建議性設計會分開標示；尚未確認的項目列於待決事項，供下一輪討論。')

doc.add_heading('1. 產品概述',level=1)
para('本系統協助個人使用者在每週時間軸中同時掌握行程與已安排任務，並將尚未安排的任務保留在待辦區。任務以截止日管理，再由使用者選擇合適日期與時段排入行事曆。產品以桌面週檢視為主要工作情境，並支援手機快速檢視與操作。')

doc.add_heading('2. 背景與問題',level=1)
para('行程與待辦若分散在不同工具，使用者不易判斷每週可用時間，也容易忽略任務截止日。產品以單一週視圖整合已排定活動與任務，並保留未排程任務清單，降低「知道要做、但尚未決定何時做」所造成的遺漏。')

doc.add_heading('3. 產品目標與非目標',level=1)
table(['類別','說明'],[
('目標','在同一週時間軸檢視行程與已安排任務。'),
('目標','管理未排任務的截止日、優先級與分類標籤。'),
('目標','讓使用者能快速新增、調整、完成或刪除個人項目。'),
('非目標（本階段）','多人共享、協作、權限角色或團隊排程。'),
('非目標（本階段）','推播、電子郵件或其他主動到期提醒。'),
('非目標（本階段）','外部行事曆同步、重複事件與複雜專案管理。'),
],[1.55,5.55])

doc.add_heading('4. 目標使用者與使用情境',level=1)
para('主要使用者為管理個人生活與工作的單一使用者。桌面電腦是主要操作環境，適合週計畫安排；手機作為輔助環境，用於查看與快速更新。')
bullets([
'週初檢視本週行程，將重要任務安排到可執行時段。',
'新增任務時先設定截止日與優先級，稍後再排入時間軸。',
'每日查看當天安排與任務進度，完成後標記狀態。',
'使用標籤或優先級篩選，快速聚焦特定類別或重要事項。'
])

doc.add_heading('5. 核心概念與資料欄位',level=1)
table(['資料欄位','行程','任務','規則 / 備註'],[
('標題','必填','必填','使用者可讀取與搜尋。'),
('日期','必填','選填（排程日）','行程日期；任務排入週曆後的執行日期。'),
('開始／結束時間','必填','排程後必填','未排任務不需先指定執行時段。'),
('截止日','不適用','可設定','任務的到期日期，與排程日期分開管理。'),
('類型','行程','任務','兩種項目在週時間軸共存。'),
('完成狀態','不適用／可選','必填狀態','任務至少包含未完成、已完成。'),
('優先級','可選','高／中／低','以簡單三級標示，建議可篩選。'),
('分類標籤','可選','可選','使用者自由輸入，例如工作、生活、學習。'),
('備註','可選','可選','補充描述或提醒事項。'),
],[1.25,1.15,1.25,3.45])
para('資料模型建議：一筆任務需同時容納「截止日」與「排程日期／時段」，兩者不可混為同一欄位。若尚未安排，排程欄位保持空值；排程後仍保留截止日。')

doc.add_heading('6. 功能需求',level=1)

doc.add_heading('6.1 週行事曆與時間軸',level=2)
table(['ID','需求','優先級','驗收條件'],[
('CAL-01','提供週檢視，顯示一週七天與時間刻度。','Must','使用者可辨識日期、星期與時段。'),
('CAL-02','行程與已排任務顯示於同一時間軸。','Must','同一日期的行程與任務可同時呈現。'),
('CAL-03','支援上一週、下一週及回到今天。','Must','切換週後內容與日期標題同步更新。'),
('CAL-04','可由週曆項目開啟編輯。','Must','點選項目可查看或更新欄位。'),
('CAL-05','週視圖支援類型、標籤、優先級篩選。','Should','變更篩選後只呈現符合條件的項目。'),
],[.7,2.9,.8,2.7])

doc.add_heading('6.2 行程管理',level=2)
bullets(['建立行程，輸入標題、日期、開始與結束時間；標籤、優先級與備註選填。','編輯或刪除既有行程。','行程需出現在對應日期與時段的週時間軸。'])

doc.add_heading('6.3 任務管理與排程',level=2)
table(['ID','需求','優先級','驗收條件'],[
('TSK-01','建立任務並設定截止日、優先級、標籤與備註。','Must','任務可先建立而不指定排程時段。'),
('TSK-02','未安排任務顯示於待安排任務區。','Must','未排任務不被誤顯示為已排入日曆。'),
('TSK-03','將未安排任務安排到某日及時段。','Must','排程完成後任務顯示於時間軸，截止日仍保留。'),
('TSK-04','完成或重新開啟任務。','Must','狀態可切換，完成狀態在畫面上可辨識。'),
('TSK-05','顯示近期未完成任務的截止日期。','Should','使用者可快速辨識截止日與逾期項目。'),
],[.7,2.9,.8,2.7])
para('排程互動建議：支援拖曳至週曆日期；同時提供點選任務後選日期／時段的替代操作，以兼顧觸控設備與可及性。')

doc.add_heading('6.4 搜尋、篩選與標籤',level=2)
bullets(['提供標題搜尋，結果可包含行程與任務。','標籤由使用者自由輸入；已有標籤可用於篩選。','優先級採高、中、低三級；篩選條件可與類型及標籤組合。'])

doc.add_heading('6.5 響應式與持久化',level=2)
bullets(['桌面版以週檢視及待安排清單並列為主要版面。','手機版需可讀取週視圖並完成新增、編輯與標記任務等核心操作。','使用者重新載入後資料需保留；正式產品應以可靠的帳戶儲存或本機資料庫實作。原型的瀏覽器 localStorage 僅供驗證使用。'])

doc.add_heading('7. 主要使用流程',level=1)
numbered([
'使用者進入系統，預設看到本週行事曆與待安排任務。',
'新增任務並輸入標題、截止日、優先級及標籤；任務先進入待安排清單。',
'使用者選擇任務，安排至日期與時間；排程後出現在同一週時間軸。',
'使用者在週視圖調整安排，並可透過篩選聚焦任務或標籤。',
'任務完成後標記完成；系統更新今日進度與未完成清單。'
])

doc.add_heading('8. 非功能需求',level=1)
table(['面向','需求'],[
('易用性','常用動作應清楚可見；新增項目欄位精簡，避免不必要的流程步驟。'),
('跨裝置','桌面與手機版需維持一致的資料語意與核心功能。'),
('可讀性','時間、優先級、完成狀態及逾期狀態需有文字或視覺提示，不應只依賴顏色。'),
('資料安全','個人資料僅供使用者本人存取；正式版本需定義備份、刪除及同步策略。'),
('效能','週視圖切換、篩選與完成狀態更新應即時回饋。'),
],[1.3,5.8])

doc.add_heading('9. 衡量指標（建議）',level=1)
bullets(['任務成功排程率：建立後有排程日的任務比例。','每週活躍使用率：每週至少查看或更新一次行程／任務的使用者比例。','任務完成率：在選定期間內完成任務數 ÷ 建立任務數。','流程可用性：使用者可在短時間內完成新增任務、安排時段及標記完成。'])
para('上述為產品驗證指標建議，正式目標值需依測試或上線基準另行設定。')

doc.add_heading('10. 範圍與版本建議',level=1)
table(['階段','建議範圍'],[
('MVP','週檢視、行程 CRUD、任務 CRUD、截止日與排程日分離、未排清單、完成狀態、優先級與標籤、篩選、響應式版面、資料持久化。'),
('後續候選','每日／月曆檢視、重複項目、鍵盤快速操作、資料匯出與匯入、跨裝置同步、外部日曆整合、提醒設定（需另行確認）。'),
],[1.3,5.8])

doc.add_heading('11. 待確認事項與假設',level=1)
table(['項目','目前假設／建議','狀態'],[
('登入與資料同步','目前以個人使用為前提；是否需帳戶登入及跨裝置同步尚未確認。','待確認'),
('任務排程方式','建議支援拖曳與表單排程兩種方式。','建議'),
('任務能否多次排程','目前假設一筆任務只對應一個執行時段；若需拆分任務，需另定義子任務或多時段模型。','待確認'),
('未設定截止日任務','允許建立無截止日任務。','待確認'),
('時間顯示範圍與週起始日','原型以星期一為週起始、06:00 起的時間區間作為示意；正式規格需確認可見時段與 12／24 小時格式。','待確認'),
('重疊與衝突處理','同一時段可顯示多筆項目；是否需偵測衝突或阻止重疊尚未確認。','待確認'),
('提醒','使用者表示不需要到期提醒；目前範圍不含推播或通知。','已確認'),
('個人化標籤','使用者可自由輸入標籤，並以高／中／低設定優先級。','已確認'),
],[1.45,4.75,.9])

doc.add_heading('12. 需求確認紀錄',level=1)
table(['主題','已確認內容'],[
('使用者','本人個人使用，不需多人協作。'),
('裝置','手機與電腦皆使用，電腦為主要環境。'),
('主要檢視','以每週檢視為主。'),
('行程與任務呈現','放在同一個時間軸。'),
('任務管理','設定截止日期，之後再安排到某一天。'),
('欄位','標題、日期時間、類型、完成狀態、備註；加入優先級與分類標籤。'),
('提醒','不需要到期提醒。'),
('優先級與標籤','高／中／低；標籤自由輸入。'),
],[1.6,5.5])

doc.add_heading('附錄：目前前端原型',level=1)
para('目前已提供單頁 HTML/CSS/JavaScript 原型，可供互動驗證。原型中的視覺配置與範例資料屬於設計示意，不等於已確認的正式產品規格。正式實作前，應先確認第 11 節的資料同步、任務排程模型及時間範圍等事項。')

# Footer with page number
for section in doc.sections:
    footer=section.footer.paragraphs[0];footer.alignment=WD_ALIGN_PARAGRAPH.RIGHT
    run=footer.add_run('個人行程與任務管理系統｜PRD v0.1　•　')
    run.font.size=Pt(8);run.font.color.rgb=RGBColor(125,136,147)
    fld=OxmlElement('w:fldSimple');fld.set(qn('w:instr'),'PAGE');footer._p.append(fld)

doc.save(OUT)
print(OUT.resolve())
