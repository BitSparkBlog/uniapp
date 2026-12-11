/**
 * Markdown → rich-text HTML（小程序端）
 *
 * rich-text 内部节点拿不到页面 scoped/wxss，样式必须内联；
 * 同时小程序不会解析 CSS 变量，所以按主题把 --hud-* token 展开成具体色值。
 * 与网站 frontend-vue MD.vue 同一套 HUD 语言：方括号标题、终端代码块、
 * 红边引用、数据表读数条；只保留 rich-text 支持的标签子集。
 */

const THEMES = {
  light: {
    text: '#26282d',
    white: '#1a1d24',
    sub: '#6b7280',
    red: '#e63946',
    link: '#c62a38',
    line: '#dcdce1',
    line2: '#ececf0',
    panel: '#ffffff',
    panel2: '#f8f8fa',
    codeBg: '#f4f4f6',
    inlineCode: '#eeeef1',
    codeKey: '#e63946',
    codeStrong: '#1a1d24',
    codeSub: '#6b7280',
    codeMuted: '#9aa0aa',
  },
  dark: {
    text: '#e8e8e8',
    white: '#ffffff',
    sub: '#888a90',
    red: '#e63946',
    link: '#ff5964',
    line: '#26282d',
    line2: '#2a2f3a',
    panel: '#131417',
    panel2: '#1e222b',
    codeBg: '#070709',
    inlineCode: '#1c1d22',
    codeKey: '#ff5964',
    codeStrong: '#f0f2f5',
    codeSub: '#9ca4b0',
    codeMuted: '#6b7280',
  },
};

const MONO = "'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace";
const pad2 = (n) => String(n).padStart(2, '0');

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 内联语法：图片 → 链接 → 行内代码 → 粗体 → 斜体 */
function inline(text, resolveUrl, p) {
  const toUrl = (raw) => (resolveUrl ? resolveUrl(raw) : raw);
  let value = escapeHtml(text);

  value = value.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) =>
    `<img src="${escapeHtml(toUrl(src))}" alt="${alt}" style="display:block;max-width:100%;height:auto;margin:22px auto;border:1px solid ${p.line};" />`
  );
  value = value.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) =>
    `<a href="${href}" style="color:${p.link};text-decoration:underline;">${label}</a>`
  );
  value = value.replace(/`([^`]+)`/g, (_, code) =>
    `<code style="padding:1px 5px;border:1px solid ${p.line2};font-size:0.88em;color:${p.codeKey};background:${p.inlineCode};font-family:${MONO};">${code}</code>`
  );
  value = value.replace(/\*\*([^*]+)\*\*/g, (_, strong) =>
    `<strong style="font-weight:700;color:${p.white};">${strong}</strong>`
  );
  value = value.replace(/(^|[^*])\*([^*]+)\*/g, (_, before, em) =>
    `${before}<em style="color:${p.text};">${em}</em>`
  );

  return value;
}

function splitRow(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
}

function isTableSeparator(line) {
  return /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/.test(line);
}

function renderTable(header, rows, p, resolveUrl) {
  const cols = header.length;
  const head = header
    .map(
      (cell) =>
        `<div style="flex:1 1 0;min-width:0;padding:9px 12px;border-right:1px solid ${p.line};font-size:11px;font-weight:600;letter-spacing:0.08em;color:${p.red};font-family:${MONO};white-space:nowrap;">${inline(cell, resolveUrl, p)}</div>`
    )
    .join('');
  const body = rows
    .map((row, ri) => {
      const cells = header
        .map((_, ci) => {
          const no = ci === 0
            ? `<span style="margin-right:10px;padding-right:8px;border-right:1px solid ${p.line2};font-size:11px;color:${p.red};font-family:${MONO};">${pad2(ri + 1)}</span>`
            : '';
          return `<div style="flex:1 1 0;min-width:0;padding:9px 12px;border-right:1px solid ${p.line};font-size:12px;line-height:1.6;color:${p.text};word-break:break-word;">${no}${inline(row[ci] || '', resolveUrl, p)}</div>`;
        })
        .join('');
      return `<div style="display:flex;border-bottom:1px solid ${p.line};">${cells}</div>`;
    })
    .join('');

  return (
    `<div style="margin:24px 0;border:1px solid ${p.line2};background:${p.panel};">` +
    `<div style="display:flex;align-items:center;gap:8px;padding:8px 14px;border-bottom:1px solid ${p.line2};background:${p.panel2};font-family:${MONO};">` +
    `<span style="display:inline-block;flex:none;width:8px;height:8px;background:${p.red};"></span>` +
    `<span style="font-size:12px;font-weight:600;color:${p.white};">数据表</span>` +
    `<span style="font-size:10px;letter-spacing:0.1em;color:${p.sub};">// DATA_TABLE</span>` +
    `<span style="margin-left:auto;font-size:11px;letter-spacing:0.08em;color:${p.red};">[ ${pad2(rows.length)} × ${pad2(cols)} ]</span>` +
    `</div>` +
    `<div style="display:flex;border-bottom:1px solid ${p.line2};background:${p.panel2};">${head}</div>` +
    body +
    `</div>`
  );
}

function renderCode(lines, lang, p) {
  const label = (lang || 'TEXT').toUpperCase();
  const body = lines
    .map((line, i) => {
      const no = `<span style="flex:0 0 auto;box-sizing:border-box;width:38px;padding:0 10px;border-right:1px solid ${p.line2};text-align:right;color:${p.codeMuted};font-family:${MONO};">${i + 1}</span>`;
      const code = `<span style="flex:1 1 auto;min-width:0;padding-left:12px;white-space:pre-wrap;word-break:break-word;color:${p.codeStrong};">${escapeHtml(line || ' ')}</span>`;
      return `<span style="display:flex;white-space:pre-wrap;">${no}${code}</span>`;
    })
    .join('');

  return (
    `<div style="margin:22px 0;border:1px solid ${p.line2};background:${p.codeBg};">` +
    `<div style="display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid ${p.line2};background:${p.panel2};">` +
    `<span style="display:inline-block;flex:none;width:9px;height:9px;background:${p.red};"></span>` +
    `<span style="font-size:11px;font-weight:600;letter-spacing:0.12em;color:${p.sub};font-family:${MONO};">// ${escapeHtml(label)}</span>` +
    `</div>` +
    `<pre style="margin:0;padding:10px 0;background:${p.codeBg};font-family:${MONO};font-size:12px;line-height:1.75;color:${p.text};">${body}</pre>` +
    `</div>`
  );
}

/**
 * @param {string} source Markdown 原文
 * @param {(path: string) => string} resolveUrl 正文相对图片地址补全
 * @param {boolean} isDark 当前主题，决定内联色值
 */
export function markdownToHtml(source, resolveUrl, isDark = false) {
  if (!source) return '';
  const p = isDark ? THEMES.dark : THEMES.light;
  const lines = String(source).replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inCode = false;
  let codeLang = '';
  let codeBuffer = [];
  let listType = '';
  let listBuffer = [];

  const flushList = () => {
    if (!listBuffer.length) return;
    const items = listBuffer
      .map((item) => `<li style="margin:6px 0;line-height:1.9;color:${p.text};">${inline(item, resolveUrl, p)}</li>`)
      .join('');
    out.push(`<${listType} style="margin:16px 0;padding-left:22px;color:${p.text};">${items}</${listType}>`);
    listBuffer = [];
    listType = '';
  };

  const flushCode = () => {
    if (!codeBuffer.length) return;
    out.push(renderCode(codeBuffer, codeLang, p));
    codeBuffer = [];
    codeLang = '';
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/\s+$/, '');

    if (/^\s*```/.test(line)) {
      if (inCode) {
        flushCode();
        inCode = false;
      } else {
        flushList();
        inCode = true;
        codeLang = line.replace(/^\s*```/, '').trim().split(/\s+/)[0] || '';
      }
      continue;
    }
    if (inCode) {
      codeBuffer.push(lines[i]);
      continue;
    }

    if (!line.trim()) {
      flushList();
      continue;
    }

    // GFM 表格：表头 + 分隔行
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      flushList();
      const header = splitRow(line);
      i += 1;
      const rows = [];
      while (i + 1 < lines.length && lines[i + 1].includes('|') && lines[i + 1].trim()) {
        i += 1;
        rows.push(splitRow(lines[i]));
      }
      out.push(renderTable(header, rows, p, resolveUrl));
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushList();
      const level = Math.min(heading[1].length, 4);
      const sizes = { 1: 27, 2: 21, 3: 19, 4: 17 };
      let inner = inline(heading[2], resolveUrl, p);
      if (level === 2) {
        const bracket = `<span style="color:${p.red};font-family:${MONO};font-weight:400;">`;
        inner = `${bracket}[ </span>${inner}${bracket} ]</span>`;
      }
      out.push(
        `<h${level} style="margin:28px 0 16px;font-size:${sizes[level]}px;font-weight:700;line-height:1.4;letter-spacing:0.03em;color:${p.white};">${inner}</h${level}>`
      );
      continue;
    }

    const unordered = line.match(/^\s*[-*+]\s+(.*)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (unordered || ordered) {
      const type = unordered ? 'ul' : 'ol';
      if (listBuffer.length && listType !== type) flushList();
      listType = type;
      listBuffer.push((unordered || ordered)[1]);
      continue;
    }
    flushList();

    if (/^\s*>\s?/.test(line)) {
      out.push(
        `<blockquote style="margin:19px 0;padding:14px 18px;border-left:3px solid ${p.red};background:${p.panel2};color:${p.sub};line-height:1.9;">${inline(line.replace(/^\s*>\s?/, ''), resolveUrl, p)}</blockquote>`
      );
      continue;
    }

    if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) {
      out.push(`<div style="margin:32px 0;border-top:1px solid ${p.line};"></div>`);
      continue;
    }

    out.push(`<p style="margin:16px 0;line-height:1.9;color:${p.text};">${inline(line, resolveUrl, p)}</p>`);
  }

  flushList();
  flushCode();
  return out.join('');
}
