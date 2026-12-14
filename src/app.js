const copy = {
  proofView:['ReportLab','ReportLab'], mupdfView:['MuPDF','MuPDF'], previewView:['Simulation','模拟预览'],
  sampleInfo:['Demo only · actual PDF exports','仅示例 · 真实 PDF 导出'],
  simInfo:['Demo only · not a PDF test','仅示例 · 模拟预览，并非 PDF 测试'],
  rlScope:['These are actual PDF renders of the sample via svglib 2.5.0 and ReportLab 5.0.1. Compare the same converter before and after. Your own files get a simulated preview only.','这是示例经 svglib 2.5.0 和 ReportLab 5.0.1 实际导出 PDF 的前后对照。同一导出器，比较修改前后。你自己的文件只显示模拟效果。'],
  pdfBefore:['Before · 0/10 labels','转换前 · 0/10 个标签'], pdfAfter:['After · 10/10 labels','转换后 · 10/10 个标签'],
  pdfShort:['Before · 0/10','转换前 · 0/10'], pdfShortAfter:['After · 10/10','转换后 · 10/10'],
  pdfScope:['These are saved renders of the same sample via MuPDF 1.25.4. The counts refer to this example only. Your own file gets a simulated preview, not a PDF test.','这是同一示例经 MuPDF 1.25.4 实际导出 PDF 的前后对照。数字只代表此示例。你自己的文件只显示模拟效果，未执行 PDF 测试。'],
  cli:['Check files in a terminal or CI','在终端或 CI 中检查文件'],
  cliHelp:['From the unpacked project, replace diagram.svg with your file. Select and press Ctrl/Cmd+C. Exit 1 flags foreignObject, 2 means the input check failed. No rendering or writes.','在解压目录下运行，请把 diagram.svg 换成你的文件。选中后按 Ctrl/Cmd+C 复制。退出码 1 表示存在 foreignObject，2 表示输入检查失败；只读，不渲染。'],
  selectCmd:['Select','选中命令'],kbd:['Tab to a control. Enter to open, Esc to close. Use ←/→ or Home/End in the view switcher.','按 Tab 选择、回车打开、Esc 关闭。切换视图可以用 ←/→ 或 Home/End。'],
  doc:['Unsupported XML declaration or stylesheet. Re-export a plain SVG without a DTD.','不支持该 XML 声明或样式表，请重新导出不含 DTD 的普通 SVG。'],
  active:['Interactive or animated content is not supported. Export a static diagram instead.','包含交互或动态元素，请重新导出静态图。'],
  external:['Link or external resource detected. Remove it in the original editor, then export again.','发现链接或外部资源。请在源文件中移除引用，再重新导出。'],
  embedded:['Images or reused objects are not supported. Export just the diagram shapes and labels.','含图片或复用对象。请在源文件中只保留图形和标签，再重新导出。'],
  marker:['Cannot preserve these arrowheads. Export simple connectors or use the original editor.','无法可靠保留该箭头，请改用简单连接线或回到源文件导出。'],
  fallback:['The HTML label and fallback do not align reliably. Export plain labels from draw.io instead.','HTML 标签与备用文字无法可靠对齐，请从 draw.io 导出纯文本标签。'],
  local:['Offline · no uploads','离线处理 · 不上传'],
  title:['Bring back the missing labels.','找回 SVG 里消失的文字。'],
  intro:['Turn HTML labels in exported SVG flowcharts into editable SVG text.','把流程图中的 HTML 标签转成可编辑的 SVG 文字。'],
  drag:['Drop a trusted SVG here or use the sample. No sign-in.','拖入可信 SVG，或直接试用示例。无需注册。'],
  choose:['Open SVG','打开 SVG'], save:['Save SVG','导出 SVG'], sample:['Load example','载入示例'],
  before:['Without HTML support · simulated','不支持 HTML 的预览 · 模拟'], after:['With native SVG text','还原为原生 SVG 文字'],
  shortBefore:['Before · simulated','转换前 · 模拟'], shortAfter:['After','转换后'],
  zoom:['Enlarge','放大'], close:['Close','关闭'], report:['Save counts · JSON','导出计数 · JSON'],
  scope:['Both views use a neutral style. Before simulates a reader that skips HTML and fallback labels. Other apps may already show some labels. Verify the saved file in your target app.','两栏均按简洁样式重绘，转换前模拟跳过 HTML 及备用标签的阅读器。有的软件原本已能显示部分文字，导出后请在目标软件里核对。'],
  limits:['What changes, and when to use the original source','适用范围和更好的源文件方案'],
  details:['Trusted, simple SVG flowcharts only (up to 750 KB, numeric label boxes and a viewBox). Labels are centered and fitted. Fonts, CSS, color semantics, hidden layers, filters, wrapping and line styles may change. Unsupported input may be rejected. Do not use for confidential or safety-critical graphics. Prefer regenerating with htmlLabels: false when the diagram source is available. The counts report excludes filenames and label text.','仅适合可信的简单 SVG 流程图，最大 750 KB，需有 viewBox 和数值标签框。程序将文字居中、缩放，可能改变原字体、配色语义、隐藏图层、滤镜、换行和线型，部分输入会拒绝转换。不用于机密材料或安全关键图纸。如有源文件，优先设置 htmlLabels: false 后重新导出。计数报告不含文件名或标签原文。'],
  credit:['Original example · document review loop','原创示例 · 文档审核回环'], size:['Choose a smaller, simpler file (up to 750 KB).','请换用更小、更简单的 SVG（不超过 750 KB）。'],
  unsafe:['Active, linked or external content is unsupported. Export a plain diagram.','此图含外部引用、链接或动态内容。请重新导出简单图形。'],
  hidden:['Hidden elements found. Flatten the diagram first.','存在隐藏元素，请先处理隐藏图层。'],
  viewbox:['A finite SVG viewBox is required.','需要有效的 SVG viewBox。'],
  xml:['This is not well-formed SVG XML. Re-export with valid XML line breaks.','SVG 的 XML 不完整，请检查换行标记或重新导出。'],
  units:['Use numeric or px label geometry and standard transforms.','标签框需为数值或 px，变换需为标准 SVG 格式。'],
  shape:['This file uses unsupported shapes or effects. Try a simpler export.','包含暂不支持的图形或效果，请尝试更简单的导出。'],
  rich:['A label contains unsupported rich content. Plain text and line breaks only.','标签含不支持的复杂内容，仅转换普通文字与换行。'],
  small:['A label would be too small to read. Enlarge its original box first.','某个标签转换后过小，请先扩大原始文本框。'],
  file:['Choose one trusted .svg file.','请选择一个可信的 .svg 文件。'],
  error:['Unable to open this file. Try a simpler SVG.','无法打开这个文件，请尝试更简单的 SVG。'],
  zero:['No HTML text labels found. No rewrite needed for this check.','没发现含文字的 HTML 标签，此项无需转换。'],
  busy:['Checking…','检查中…'], held:['Export paused','暂不导出']
};
const $ = id => document.getElementById(id);
let chinese = navigator.language.toLowerCase().startsWith('zh');
let showingProof = false, isDemo = false;
let current = null, activeName = '', token = 0, issue = '', previews = [];
const t = key => (copy[key] || copy.error)[chinese ? 1 : 0];

function translate() {
  document.documentElement.lang = chinese ? 'zh-CN' : 'en';
  $('language').textContent = chinese ? 'EN' : '中文';
  const alt = showingProof ? {before:'pdfBefore',after:'pdfAfter',scope:showingProof==='reportlab'?'rlScope':'pdfScope',shortBefore:'pdfShort',shortAfter:'pdfShortAfter'} : {sampleInfo:'simInfo'};
  const label = key => t(alt[key] || key);
  document.querySelectorAll('[data-i]').forEach(x => x.textContent = label(x.dataset.i));
  $('first').alt = label('before'); $('second').alt = label('after');
  $('scope').hidden = !current?.report.html_labels;
  $('fileName').textContent = activeName;
  if (issue) $('summary').textContent = t(issue === 'busy' ? 'busy' : 'held');
  let warning = issue && issue !== 'busy' ? t(issue) : '';
  if (current) {
    const r = current.report;
    $('summary').textContent = chinese ? r.html_labels + ' 个标签 → ' + r.restored_lines + ' 行原生文字' :
      r.html_labels + ' HTML labels → ' + r.restored_lines + ' native lines';
    if (!r.html_labels) {
      warning = t('zero');
      $('summary').textContent = chinese ? '无需重绘 · '+r.native_before+' 个原生文字元素' :
        'Unchanged · '+r.native_before+' native text elements';
    } else if (r.expanded_fallbacks) {
      warning = chinese ? '已用完整文字替换 '+r.expanded_fallbacks+' 处截断的备用标签。请核对换行及位置。' :
        'Restored '+r.expanded_fallbacks+' truncated fallbacks. Please check wrapping and placement.';
    }
    if (r.small_labels) warning = chinese ? r.small_labels+' 处小于 10 个图形单位，请放大核对。' :
      r.small_labels+' labels under 10 diagram units. Inspect closely.';
  }
  $('notice').hidden = !warning; $('notice').textContent = warning;
}
function setView(real) {
  showingProof = isDemo && real ? real : false;
  $('proofBar').hidden = !isDemo;
  $('proofView').setAttribute('aria-pressed',String(showingProof==='reportlab'));
  $('mupdfView').setAttribute('aria-pressed',String(showingProof==='mupdf'));
  $('previewView').setAttribute('aria-pressed',String(!showingProof));
  const pics = showingProof==='reportlab' ? labPDF : showingProof==='mupdf' ? actualPDF : previews;
  if (pics.length===2) { $('first').src = pics[0]; $('second').src = pics[1]; }
  translate();
}
function clear() {
  isDemo = showingProof = false; $('proofBar').hidden = true;
  current = null;
  $('save').disabled = $('report').disabled = true;
  document.querySelector('.compare').hidden = $('mobileTabs').hidden = true;
  for (const id of ['first','second','zoomed']) $(id).removeAttribute('src');
  previews.forEach(u => URL.revokeObjectURL(u)); previews = [];
  if ($('zoom').open) $('zoom').close();
}
function reset(name) { clear(); activeName = name; issue = 'busy'; translate(); return ++token; }
function objectURL(text, type) { return URL.createObjectURL(new Blob([text],{type})); }
function show(raw, id) {
  if (id !== token) return;
  try {
    const knownSample = raw.replace(/\r\n/g,'\n').trim() === sampleSVG.trim();
    const result = Labelraft.analyze(raw);
    if (!result.report.html_labels) {
      current=result; issue=''; $('report').disabled=false; translate(); return;
    }
    previews = [result.limited,result.repaired].map(x => objectURL(x,'image/svg+xml;charset=utf-8'));
    isDemo = knownSample && hasPDF;
    current = result; issue = '';
    document.querySelector('.compare').hidden = $('mobileTabs').hidden = false;
    $('save').disabled = !result.report.html_labels;
    $('report').disabled = false; changeTab('right'); setView(isDemo ? 'reportlab' : false);
  } catch (e) {
    clear(); issue = Object.hasOwn(copy,e.message) ? e.message : 'error';
  }
  translate();
}
function example(){ show(sampleSVG,reset('review.svg')); }
async function loadFiles(files) {
  const file = files[0], id = reset(file?.name || '');
  if (files.length !== 1 || !/\.svg$/i.test(file.name)) { issue='file'; translate(); return; }
  if (file.size > 750000) { issue='size'; translate(); return; }
  try { show(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()),id); }
  catch { if (id===token) { issue='file'; translate(); } }
}
function exportFile(name, contents, type){
  const a=document.createElement('a'), url=objectURL(contents,type);
  a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function changeTab(side){
  document.querySelector('.compare').dataset.active=side;
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===side)));
}
$('language').onclick=()=>{ chinese=!chinese; translate(); };
$('sample').onclick=example;
$('proofView').onclick=()=>setView('reportlab');
$('mupdfView').onclick=()=>setView('mupdf');
$('previewView').onclick=()=>setView(false);
$('selectCmd').onclick=()=>{ $('cmd').focus(); $('cmd').select(); };
for (const group of ['#proofBar .modes','#mobileTabs']) {
  const bar = document.querySelector(group);
  bar.addEventListener('keydown',e=>{
    const options = Array.from(bar.querySelectorAll('button'));
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key) || !options.includes(e.target)) return;
    e.preventDefault();
    const index=options.indexOf(e.target);
    const next = e.key==='Home' ? options[0] : e.key==='End' ? options.at(-1) :
      options[(options.length+index+(e.key==='ArrowRight'?1:-1))%options.length];
    next.focus(); next.click();
  });
}
$('choose').onclick=()=>$('picker').click();
$('picker').onchange=()=>{ const files=Array.from($('picker').files); $('picker').value=''; if (files.length) loadFiles(files); };
$('save').onclick=()=>{ if(current?.report.html_labels) exportFile('labelraft-native.svg',current.repaired,'image/svg+xml;charset=utf-8'); };
$('report').onclick=()=>{ if(current) exportFile('labelraft-counts.json',JSON.stringify(current.report,null,2)+'\n','application/json'); };
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>changeTab(b.dataset.tab));
function enlarge(id){
  if (!current) return;
  $('zoomed').src=$(id).src; $('zoomed').alt=$(id).alt;
  $('zoomTitle').textContent=$(id).alt; $('zoom').showModal();
}
document.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>enlarge(b.dataset.zoom));
for (const id of ['first','second']) $(id).onclick=()=>enlarge(id);
$('close').onclick=()=>$('zoom').close();
document.addEventListener('dragover',e=>{e.preventDefault(); $('zone').classList.add('hover');});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget) $('zone').classList.remove('hover');});
document.addEventListener('drop',e=>{e.preventDefault(); $('zone').classList.remove('hover'); loadFiles(Array.from(e.dataTransfer.files));});
example();
