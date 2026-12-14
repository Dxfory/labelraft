/* A narrow, fail-closed diagram rewriter. No input element is attached to the page. */
const Labelraft = (() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const allowed = new Set('svg g defs marker path rect circle ellipse line polygon polyline text tspan foreignObject style title desc metadata filter'.split(' '));
  const htmlTags = new Set('div p span br b i em strong small code'.split(' '));
  const shapes = new Set('rect circle ellipse polygon polyline path line'.split(' '));
  const scalar = new Set('x y x1 y1 x2 y2 cx cy dx dy r rx ry width height refX refY markerWidth markerHeight'.split(' '));
  const canvas = document.createElement('canvas').getContext('2d');
  const num = n => String(Math.round(n * 100) / 100);
  function fail(reason){ throw new Error(reason); }
  function value(raw, missing = 0) {
    if (raw == null) return missing;
    const s = raw.trim().replace(/px$/, '');
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s) || Math.abs(Number(s)) > 100000) fail('units');
    return Number(s);
  }
  function view(raw) {
    const box = String(raw || '').trim().split(/[\s,]+/);
    if (box.length !== 4) fail('viewbox');
    const v = box.map(x => value(x));
    if (v[2] <= 0 || v[3] <= 0 || v[2] / v[3] > 40 || v[3] / v[2] > 40) fail('viewbox');
    return v;
  }
  function labelLines(el) {
    let a = '';
    function walk(n, depth) {
      if (depth > 18) fail('size');
      if (n.nodeType === 3 || n.nodeType === 4) { a += n.nodeValue.replace(/\s+/g, ' '); return; }
      if (n.nodeType !== 1) return;
      const tag = n.localName;
      if (!htmlTags.has(tag)) fail('rich');
      if (tag === 'br') { a += '\n'; return; }
      const block = tag === 'p' || tag === 'div';
      if (block && a.trim()) a += '\n';
      for (const child of n.childNodes) walk(child, depth + 1);
      if (block && a.trim()) a += '\n';
    }
    for (const child of el.childNodes) walk(child, 0);
    const out = a.split('\n').map(line => line.replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (out.length > 18 || a.length > 1500) fail('size');
    return out;
  }
  function analyze(raw) {
    if (!raw || raw.length > 750000) fail('size');
    // Strip this exact declaration as inert bytes BEFORE the XML parser.
    // No DTD is ever parsed or fetched. Other declarations remain unsupported.
    const standard = '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">';
    const standardDtd = raw.includes(standard);
    if (standardDtd) raw = raw.replace(standard, '');
    if (/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(raw)) fail('doc');
    const doc = new DOMParser().parseFromString(raw, 'application/xml');
    const root = doc.documentElement;
    if (doc.getElementsByTagName('parsererror').length || root.localName !== 'svg' || root.namespaceURI !== NS) fail('xml');
    const nodes = doc.getElementsByTagName('*');
    if (nodes.length > 3500) fail('size');
    const feature='http://www.w3.org/TR/SVG11/feature#Extensibility';
    // Recognise only the exporter’s inert fallback notice, never a user link.
    const footer=root.lastElementChild, first=footer?.firstElementChild, last=footer?.lastElementChild;
    const urls=['https://www.drawio.com/doc/faq/svg-export-text-problems',
                'https://www.diagrams.net/doc/faq/svg-export-text-problems'];
    const drawBoxes=doc.querySelectorAll('switch > foreignObject');
    const dropNotice=drawBoxes.length>0 && footer?.localName==='switch' && footer.children.length===2 &&
        first.localName==='g' && first.children.length===0 && first.getAttribute('requiredFeatures')===feature &&
        last.localName==='a' && last.children.length===1 && last.firstElementChild.localName==='text' &&
        last.firstElementChild.children.length===0 && last.getAttribute('target')==='_blank' &&
        urls.includes(last.getAttributeNS('http://www.w3.org/1999/xlink','href')) &&
        ['Text is not SVG - cannot display','Viewer does not support full SVG 1.1'].includes(last.textContent.trim());
    const checkCSS=css=>{
      if (/@import|url\(\s*(?!#|"data:font\/woff2;base64,)/i.test(css)) fail('external');
    };
    const hiddenCSS = /(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|(?:^|[;{\s])opacity\s*:\s*(?:0+(?:\.0*)?|\.0+)%?(?=\s*(?:;|!|}|$)))/i;
    for (const n of nodes) {
      if (n.hasAttribute('hidden') || (n.localName==='style' && hiddenCSS.test(n.textContent)) ||
          (n.hasAttribute('opacity') && /^\s*(?:0+(?:\.0*)?|\.0+)%?\s*$/.test(n.getAttribute('opacity')))) fail('hidden');
      if (n.localName==='style') checkCSS(n.textContent);
      if (/^(?:image|use|feImage)$/i.test(n.localName)) fail('embedded');
      if (n.localName==='a' && !(dropNotice && n===last)) fail('external');
      if (/^(?:script|iframe|object|embed|canvas|audio|video|set|animate.*)$/i.test(n.localName)) fail('active');
      for (const a of n.attributes) {
        if (/^on/i.test(a.localName)) fail('active');
        if (/^(?:href|src|base)$/i.test(a.localName) &&
            !(dropNotice && n===last && a.namespaceURI==='http://www.w3.org/1999/xlink' && a.localName==='href')) fail('external');
        if (a.name==='style' || a.value.includes('url(')) checkCSS(a.value);
        if (/^(?:style|visibility|display)$/i.test(a.name) &&
            (hiddenCSS.test(a.value) || /^\s*(?:hidden|none|collapse)\s*$/i.test(a.value))) fail('hidden');
      }
    }
    const box = view(root.getAttribute('viewBox'));
    if (dropNotice) footer.remove();
    if (standardDtd && !drawBoxes.length) fail('doc');
    if (!doc.getElementsByTagNameNS(NS,'foreignObject').length) {
      // Do not even redraw a native diagram. No SVG bytes are sent to an image.
      return {limited:null,repaired:null,labels:[], report:{
        tool:'Labelraft',check:'no HTML containers; no redraw or export',
        html_labels:0,restored_lines:0,native_before:doc.getElementsByTagNameNS(NS,'text').length,
        action:'unchanged',small_labels:0,blank_slots:0}};
    }
    const output = document.implementation.createDocument(NS, 'svg', null);
    const dest = output.documentElement;
    dest.setAttribute('viewBox', box.join(' '));
    const scale = Math.min(1, 4096 / Math.max(box[2], box[3]));
    dest.setAttribute('width', num(box[2] * scale));
    dest.setAttribute('height', num(box[3] * scale));
    const labels = [], patches = [], ids = new Set(), refs = [];
    let paired=0, expanded=0;
    let native = 0, small = 0, lines = 0, blanks = 0;
    function add(parent, tag, attrs = {}) {
      const n = output.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      parent.appendChild(n);
      return n;
    }
    function transfer(source, target, isMarker) {
      for (const a of source.attributes) {
        const k = a.name, v = a.value.trim();
        if (scalar.has(k)) target.setAttribute(k, String(value(v)));
        if (k === 'transform') {
          if (v && !/^(?:(?:translate|rotate|scale|skewX|skewY|matrix)\s*\([\s\d.,eE+-]+\)[,\s]*)+$/.test(v)) fail('units');
          if (v) target.setAttribute(k, v);
        }
        if (k === 'd' || k === 'points') {
          if (v.length > 65000 || !/^[\s,0-9.eE+MmLlHhVvCcSsQqTtAaZz-]*$/.test(v)) fail('shape');
          target.setAttribute(k, v);
        }
        if (/^marker-(start|mid|end)$/.test(k) && v !== 'none') {
          const match = /^url\(#([\w:.-]+)\)$/.exec(v);
          if (!match || isMarker) fail('shape');
          refs.push(match[1]); target.setAttribute(k, v);
        }
      }
    }
    // Only handle a paired draw.io switch. The text fallback anchors geometry.
    // CSS is not applied: three literal numeric fields are cross-checked only.
    function drawLabel(n, parent) {
      const [html,t]=n.children;
      if (n.children.length!==2 || html?.localName!=='foreignObject' || t?.localName!=='text' ||
          html.namespaceURI!==NS || t.namespaceURI!==NS || t.children.length!==0 ||
          html.getAttribute('requiredFeatures')!==feature || t.getAttribute('text-anchor')!=='middle' ||
          html.getAttribute('width')!=='100%' || html.getAttribute('height')!=='100%' ||
          html.firstElementChild?.localName!=='div' || html.children.length!==1 ||
          [n,html,t].some(el=>el.hasAttribute('transform')) || !t.hasAttribute('x') || !t.hasAttribute('y')) fail('fallback');
      const parts=labelLines(html);
      if (!parts.length || parts.length>3) fail('fallback');
      const plain=parts.join(' ').replace(/\s+/g,' ').trim();
      const alternative=t.textContent.replace(/\s+/g,' ').trim();
      const prefix=alternative.replace(/(?:\.\.\.|…)$/,'').trim();
      if (alternative===plain) paired++;
      else if (prefix!==alternative && prefix.length>=3 && plain.startsWith(prefix)) expanded++;
      else fail('fallback');
      const style=html.firstElementChild.getAttribute('style')||'';
      const dimension=key=>{
        const vals=style.split(';').map(x=>x.trim()).filter(x=>x.startsWith(key+':'));
        if (vals.length!==1 || !vals[0].endsWith('px')) fail('fallback');
        return value(vals[0].slice(key.length+1));
      };
      const x=value(t.getAttribute('x')), y=value(t.getAttribute('y'));
      const size=value(t.getAttribute('font-size'));
      const w=dimension('width'), top=dimension('padding-top'), left=dimension('margin-left');
      if (w<=0 || Math.abs(x-left-w/2)>2 || Math.abs(y-top-.33*size)>2 ||
          size<6 || size>42 || (w<=2 && (plain.length>12 || parts.length!==1))) fail('fallback');
      canvas.font='100px Arial, sans-serif';
      const widest=Math.max(1,...parts.map(t=>canvas.measureText(t).width));
      const fitted=w<=2?size:Math.min(size,96*w/widest);
      if (fitted<6 || fitted<size*.78) fail('small');
      if (fitted<10) small++;
      const g=add(parent,'g');
      for (let i=0;i<parts.length;i++) {
        const label=add(g,'text',{x:num(x),y:num(y+(i-(parts.length-1)/2)*1.44*fitted),
          'text-anchor':'middle','font-family':'Arial, sans-serif','font-size':num(fitted),
          fill:'#122e34',stroke:'none'});
        label.textContent=parts[i];
      }
      labels.push(parts.join('\n')); lines+=parts.length; patches.push(g);
    }
    function visit(n, parent, depth = 0, inMarker = false) {
      if (depth > 42) fail('size');
      const tag = n.localName;
      if (n.namespaceURI===NS && tag==='switch') {
        if (inMarker || parent.closest('defs')) fail('shape');
        drawLabel(n,parent); return;
      }
      if (n.namespaceURI !== NS || !allowed.has(tag) || tag === 'svg') fail('shape');
      if (['style','filter','title','desc','metadata'].includes(tag)) return;
      if (tag === 'foreignObject') {
        if (inMarker || parent.closest('defs')) fail('shape');
        const parts = labelLines(n);
        if (!parts.length) { blanks++; return; }
        const x = value(n.getAttribute('x')), y = value(n.getAttribute('y'));
        const w = value(n.getAttribute('width')), h = value(n.getAttribute('height'));
        if (w <= 0 || h <= 0) fail('units');
        const edge = !!n.querySelector('.edgeLabel, .labelBkg');
        const font = 'Arial, sans-serif';
        canvas.font = '100px ' + font;
        const widest = Math.max(...parts.map(line => canvas.measureText(line).width), 1);
        const size = Math.min(edge ? 15 : 18, h / ((parts.length>1?1.44:1.22) * parts.length), 96 * w / widest);
        if (size < 4) fail('small');
        if (size < 10) small++;
        const center = x + w / 2, mid = y + h / 2;
        const g = add(parent, 'g');
        if (n.hasAttribute('transform')) {
          const t = n.getAttribute('transform');
          if (!/^(?:(?:translate|rotate|scale|skewX|skewY|matrix)\s*\([\s\d.,eE+-]+\)[,\s]*)+$/.test(t)) fail('units');
          g.setAttribute('transform', t);
        }
        if (edge) add(g, 'rect', {x:num(x-3),y:num(y),width:num(w+6),height:num(h),fill:'#ffffff',rx:'3',stroke:'none'});
        for (let i = 0; i < parts.length; i++) {
          const baseline = mid + (i-(parts.length-1)/2) * size * 1.44 + size * .34;
          const text = add(g, 'text', {x:num(center),y:num(baseline),
            'text-anchor':'middle', 'font-family':font, 'font-size':num(size),
            fill:edge?'#245854':'#102f36',stroke:'none'});
          text.textContent = parts[i];
        }
        labels.push(parts.join('\n'));
        lines += parts.length; patches.push(g); return;
      }
      const out = add(parent, tag);
      const marker = tag === 'marker' || inMarker;
      transfer(n, out, marker);
      if (tag === 'marker') {
        const id = n.getAttribute('id');
        if (!id || !/^[\w:.-]+$/.test(id) || ids.has(id)) fail('shape');
        ids.add(id); out.setAttribute('id',id);
        if (n.hasAttribute('viewBox')) out.setAttribute('viewBox',view(n.getAttribute('viewBox')).join(' '));
        for (const [key, check] of [['markerUnits',/^(userSpaceOnUse|strokeWidth)$/],['orient',/^(auto|auto-start-reverse|[0-9.-]+)$/]]) {
          if (check.test(n.getAttribute(key))) out.setAttribute(key,n.getAttribute(key));
        }
      }
      if (shapes.has(tag)) {
        const arrow = inMarker;
        const wire = ['path','line','polyline'].includes(tag) && !arrow;
        const polygon = tag === 'polygon';
        // Explicitly close polygons for readers that fill the closing side
        // but do not stroke it. Do not change marker-bearing point lists.
        if (polygon && ![...out.attributes].some(a => a.name.startsWith('marker-'))) {
          const xy = (out.getAttribute('points') || '').trim().split(/[\s,]+/);
          if (xy.length < 6 || xy.length % 2 || xy.some(c => !Number.isFinite(+c))) fail('shape');
          if (+xy[0] !== +xy.at(-2) || +xy[1] !== +xy.at(-1)) {
            out.setAttribute('points',xy.join(' ')+' '+xy[0]+' '+xy[1]);
          }
        }
        out.setAttribute('fill', arrow?'#436d73':wire?'none':polygon?'#f9e8bf':'#edf7f5');
        out.setAttribute('stroke', arrow?'none':wire?'#436d73':polygon?'#a57628':'#297168');
        out.setAttribute('stroke-width',wire?'2.2':'1.8');
        const cls=n.getAttribute('class') || '';
        if (cls.includes('edge-pattern-dotted')) out.setAttribute('stroke-dasharray','4 4');
        if (n.getAttribute('fill')==='none') out.setAttribute('fill','none');
        if (drawBoxes.length && !inMarker) {
          // Preserve simple explicit flat colours; never copy a style or URL.
          for (const name of ['stroke','fill']) {
            const paint=n.getAttribute(name);
            if (!paint || !/^(?:none|#[\da-f]{3}|#[\da-f]{6}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))$/i.test(paint)) fail('shape');
            out.setAttribute(name,paint);
          }
          out.setAttribute('stroke-width',String(value(n.getAttribute('stroke-width'),1)));
          if (n.hasAttribute('stroke-dasharray')) {
            const dash=n.getAttribute('stroke-dasharray');
            if (!/^[\d ,.]+$/.test(dash)) fail('shape');
            out.setAttribute('stroke-dasharray',dash);
          }
        }

      }
      if (tag === 'text' || tag === 'tspan') {
        if (tag === 'text') native++;
        const anchor = n.getAttribute('text-anchor');
        if (['start','middle','end'].includes(anchor)) out.setAttribute('text-anchor',anchor);
        out.setAttribute('font-family','Arial, sans-serif');
        if (n.hasAttribute('font-size')) out.setAttribute('font-size',String(value(n.getAttribute('font-size'))));
        out.setAttribute('fill','#102f36');
      }
      for (const item of n.childNodes) {
        if (item.nodeType === 1) visit(item,out,depth+1,marker);
        else if ((tag === 'text' || tag === 'tspan') && (item.nodeType===3 || item.nodeType===4)) {
          out.appendChild(output.createTextNode(item.nodeValue));
        }
      }
    }
    for (const child of root.children) visit(child,dest);
    if (refs.some(key => !ids.has(key))) fail('shape');
    // A few print paths ignore SVG markers. Expand only known, triangular
    // Mermaid end markers into polygons; do not guess other marker semantics.
    const markerMap = new Map([...dest.querySelectorAll('marker')].map(el => [el.id,el]));
    let baked = 0;
    for (const el of [...dest.querySelectorAll('path[marker-end]')]) {
      const id = el.getAttribute('marker-end').slice(5,-1), marker = markerMap.get(id);
      if (!marker || marker.children.length !== 1 || marker.getAttribute('orient') !== 'auto' ||
          marker.getAttribute('markerUnits') !== 'userSpaceOnUse') continue;
      const tip = marker.firstElementChild;
      const sig = (tip.getAttribute('d') || '').replace(/[\s,]+/g,' ').trim();
      if (!['M 0 0 L 11.5 7 L 0 14 z','M 0 0 L 10 5 L 0 10 z'].includes(sig) ||
          tip.hasAttribute('transform') || marker.hasAttribute('transform')) continue;
      const [x0,y0,w,h] = view(marker.getAttribute('viewBox'));
      const k = Math.min(value(marker.getAttribute('markerWidth'))/w,
                         value(marker.getAttribute('markerHeight'))/h);
      const rx = value(marker.getAttribute('refX')), ry = value(marker.getAttribute('refY'));
      if (!(k>0) || x0 || y0 || ![[11.5,14],[10,10]].some(([x,y]) => w===x && h===y)) continue;
      const path = document.createElementNS(NS,'path');
      path.setAttribute('d',el.getAttribute('d'));
      const length = path.getTotalLength();
      if (!Number.isFinite(length) || length < k*w) continue;
      const b = path.getPointAtLength(length), a = path.getPointAtLength(length-.25);
      const r = Math.hypot(b.x-a.x,b.y-a.y);
      if (!(r>0)) continue;
      const u = (b.x-a.x)/r, v = (b.y-a.y)/r;
      const coords = [[0,0],[w,h/2],[0,h]].map(([x,y]) =>
        num(b.x+k*(u*(x-rx)-v*(y-ry)))+','+num(b.y+k*(v*(x-rx)+u*(y-ry))));
      const arrow = add(el.parentNode, 'polygon', {points:coords.join(' '), fill:'#436d73',stroke:'none'});
      if (el.hasAttribute('transform')) arrow.setAttribute('transform',el.getAttribute('transform'));
      el.after(arrow); el.removeAttribute('marker-end'); baked++;
    }
    if (refs.length!==baked) fail('marker');
    if (drawBoxes.length && paired+expanded!==labels.length) fail('fallback');
    if (labels.length+blanks!==doc.getElementsByTagNameNS(NS,'foreignObject').length) fail('shape');
    // Once expanded, unused marker templates confuse some PDF exporters.
    for (const marker of [...dest.querySelectorAll('marker')]) marker.remove();
    // Certain PDF engines draw dash arrays as solid lines. For the Mermaid
    // dotted class, write literal on-segments after expanding end markers.
    let dotted = 0, segmentBudget = 1200;
    for (const el of [...dest.querySelectorAll('path[stroke-dasharray]')]) {
      if (drawBoxes.length) fail('shape');
      const d = el.getAttribute('d') || '';
      if (!/^M[0-9LcCQeE.,\s+-]+$/.test(d)) fail('shape');
      const geometry=document.createElementNS(NS,'path');
      geometry.setAttribute('d',d);
      const length=geometry.getTotalLength();
      if (!(length>0) || !Number.isFinite(length) || length>6000) fail('shape');
      const cmds=[];
      for (let start=0;start<length;start+=8) {
        if (--segmentBudget<0) fail('size');
        const stop=Math.min(length,start+4);
        const steps=Math.ceil(stop-start);
        for (let j=0;j<=steps;j++) {
          const pt=geometry.getPointAtLength(start+(stop-start)*j/steps);
          cmds.push((j===0?'M':'L')+num(pt.x)+','+num(pt.y));
        }
      }
      el.removeAttribute('stroke-dasharray');
      el.setAttribute('d',cmds.join('')); dotted++;
    }
    const asString = () => new XMLSerializer().serializeToString(dest);
    const repaired = asString();
    for (const el of patches) el.remove();
    const limited = asString();
    return { repaired, limited, labels, report:{
      tool:'Labelraft', check:'HTML label inventory, not a target-app rendering guarantee',
      html_labels:labels.length, native_before:native, restored_lines:lines,
      action:labels.length?'redraw':'empty', paired_fallbacks:paired, expanded_fallbacks:expanded,
      stripped_standard_declaration:standardDtd, removed_exporter_notice:!!dropNotice,
      expanded_arrowheads:baked, dotted_paths:dotted, remaining_marker_references:refs.length-baked,
      blank_slots:blanks, small_labels:small, style:drawBoxes.length?'flat SVG paint; CSS and editor metadata omitted':'neutral redraw; input CSS and effects omitted'
    }};
  }
  return Object.freeze({analyze});
})();
