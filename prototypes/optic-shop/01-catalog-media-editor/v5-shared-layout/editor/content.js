import { FRAME_SHAPES, RIM_TYPES, COATINGS } from '../data.js';
import { first } from './ui.js';
import { isValidHttpsUrl, calcRecommendedPd } from './catalog-rules.js';

const { clone, bind } = Mockup;

export function renderVideo(url) {
  const raw = String(url || '').trim();
  if (!raw) return clone('tpl-video-empty');
  if (!isValidHttpsUrl(raw)) return clone('tpl-video-invalid');
  const ytMatch = raw.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return ytMatch
    ? bind(clone('tpl-video-embed'), { url: 'https://www.youtube-nocookie.com/embed/' + ytMatch[1] })
    : bind(clone('tpl-video-link'), { url: new URL(raw).href });
}

// ==================== SAFE SANITIZER & REUSABLE BLOCK RENDERER (B-09) ====================
function sanitizeTextInline(raw) {
  // Strips any HTML tags/scripts, keeps plain safe text + converts **bold** and *italic* and ^sup^ safely
  const stripped = String(raw || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
  const formats = [
    ['strong', /\*\*(.+?)\*\*/g],
    ['em', /\*(.+?)\*/g],
    ['sup', /\^([0-9°D+-]+)\^/g]
  ];
  function appendText(parent, text, level) {
    if (level === formats.length) { parent.append(text); return; }
    const [tag, pattern] = formats[level];
    text.split(pattern).forEach((piece, i) => {
      if (!piece) return;
      const target = i % 2 ? first('tpl-doc-' + tag) : parent;
      if (target !== parent) parent.append(target);
      appendText(target, piece, level + 1);
    });
  }
  const fragment = document.createDocumentFragment();
  appendText(fragment, stripped, 0);
  return fragment;
}

function renderSpecsSummary(p) {
  const rows = [];
  const s = p.specs || {};
  if (p.category === 'FRAME' || p.category === 'SUNGLASSES') {
    rows.push(['Dáng gọng', FRAME_SHAPES[s.shape] || s.shape]);
    rows.push(['Kiểu viền', RIM_TYPES[s.rimType] || s.rimType]);
    rows.push(['Kích thước (A-DBL-Càng)', `${s.aMm}-${s.dblMm}-${s.templeMm} mm · Cao B: ${s.bMm} mm · ED: ${s.edMm} mm`]);
    rows.push(['Trọng lượng', `${s.weightG} g`]);
    const pd = calcRecommendedPd(s);
    if (pd) rows.push(['Khoảng PD phù hợp', `${pd.minPd}–${pd.maxPd} mm`]);
    if (s.rimType === 'RIMLESS') rows.push(['Giới hạn độ lắp', `Tối đa ±${s.maxSphLimit} D (chống nứt lỗ khoan)`]);
  } else if (p.category === 'LENS_BLANK') {
    rows.push(['Thiết kế & Chiết suất', `${s.lensDesign} · Chiết suất ${s.refractiveIndex}`]);
    rows.push(['Chế độ cung ứng', s.stockMode === 'RX_ORDER' ? `Đặt hãng (${s.leadTimeDays} ngày)` : 'Sẵn kho theo ma trận độ']);
    rows.push(['Váng phủ', (s.coatings || []).map((c) => COATINGS.find((x) => x.id === c)?.label || c).join(', ') || 'Tiêu chuẩn']);
  } else if (p.category === 'CONTACT_LENS') {
    rows.push(['Thông số quang học', `BC ${s.bcMm} mm · DIA ${s.diaMm} mm · ${s.clType}`]);
    rows.push(['Dải độ & Chu kỳ', `${s.powerRange} · ${s.wearSchedule}`]);
    rows.push(['Độ ẩm & Thấm oxy', `${s.waterContentPct}% · Dk/t ${s.dkT}`]);
  } else if (p.category === 'READING_GLASSES') {
    rows.push(['Độ đọc sẵn', `${s.readPower} · PD chuẩn ${s.standardPdMm} mm`]);
    rows.push(['Dáng & Kiểu viền', `${FRAME_SHAPES[s.shape] || ''} · ${RIM_TYPES[s.rimType] || ''}`]);
  } else {
    rows.push(['Quy cách', s.unitSpec || 'Tiêu chuẩn']);
    rows.push(['Xuất xứ', s.origin || '—']);
  }
  const box = first('tpl-spec-summary');
  box.querySelector('tbody').append(...rows.map(([name, value]) => bind(clone('tpl-spec-row'), { name, value })));
  return box;
}

export function renderDocBlocks(p, isEditorPreview = false) {
  if (!p.docBlocks?.length) return clone('tpl-doc-empty');
  const body = first('tpl-doc-body');
  for (const b of p.docBlocks) {
    if (b.type === 'heading' || b.type === 'paragraph') {
      const block = first(b.type === 'heading' ? 'tpl-doc-h3' : 'tpl-doc-p');
      block.append(sanitizeTextInline(b.text));
      body.append(block);
    } else if (b.type === 'bullets') {
      const list = first('tpl-doc-ul');
      for (const item of String(b.text || '').split('\n').filter(line => line.trim())) {
        const li = first('tpl-doc-li');
        li.append(sanitizeTextInline(item));
        list.append(li);
      }
      body.append(list);
    } else if (b.type === 'spec_table') {
      body.append(renderSpecsSummary(p));
    } else if (b.type === 'optometrist_box') {
      const approver = String(b.approvedBy || '').trim();
      if (b.approved && approver) {
        const box = bind(first('tpl-doc-approved'), { approver });
        box.querySelector('[data-content]').append(sanitizeTextInline(b.text));
        body.append(box);
      } else if (isEditorPreview) body.append(clone('tpl-doc-pending'));
    }
  }
  return body;
}
