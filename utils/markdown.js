/**
 * 极简 Markdown → rich-text HTML
 * 小程序 rich-text 只支持有限标签子集，这里只转换博客正文常见语法：
 * 标题 / 段落 / 图片 / 链接 / 粗体 / 行内代码 / 代码块 / 引用 / 列表 / 分割线。
 * 不做 XSS 场景（内容来自本站后端），但先转义 HTML 避免正文里的尖括号破坏结构。
 */
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** 内联渲染：resolveUrl 用于把正文相对图片路径补成小程序可加载的完整 URL */
function inline(text, resolveUrl) {
  const toUrl = (raw) => (resolveUrl ? resolveUrl(raw) : raw);
  let value = escapeHtml(text);
  value = value.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) =>
    `<img src="${toUrl(src)}" alt="${alt}" style="max-width:100%;height:auto;" />`
  );
  value = value.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" style="color:#e63946;">$1</a>');
  value = value.replace(/`([^`]+)`/g, '<code style="color:#e63946;background:#f4f4f6;">$1</code>');
  value = value.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return value;
}

export function markdownToHtml(source, resolveUrl) {
  if (!source) return '';
  const lines = String(source).replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inCode = false;
  let codeBuffer = [];
  let listBuffer = [];

  const flushList = () => {
    if (!listBuffer.length) return;
    out.push(`<ul>${listBuffer.map((item) => `<li>${inline(item, resolveUrl)}</li>`).join('')}</ul>`);
    listBuffer = [];
  };
  const flushCode = () => {
    if (!codeBuffer.length) return;
    out.push(`<pre style="background:#f4f4f6;padding:8px;white-space:pre-wrap;">${escapeHtml(codeBuffer.join('\n'))}</pre>`);
    codeBuffer = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^\s*```/.test(line)) {
      if (inCode) flushCode();
      else {
        flushList();
        inCode = true;
      }
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      codeBuffer.push(raw);
      continue;
    }
    if (!line.trim()) {
      flushList();
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushList();
      const level = Math.min(heading[1].length, 4) + 1;
      out.push(`<h${level} style="color:#26282d;font-weight:700;">${inline(heading[2], resolveUrl)}</h${level}>`);
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      listBuffer.push(line.replace(/^\s*[-*+]\s+/, ''));
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      flushList();
      out.push(`<blockquote style="border-left:4px solid #e63946;padding-left:8px;color:#6b7280;">${inline(line.replace(/^\s*>\s?/, ''), resolveUrl)}</blockquote>`);
      continue;
    }
    if (/^\s*(---|\*\*\*)\s*$/.test(line)) {
      flushList();
      out.push('<hr style="border:none;border-top:1px solid #dcdce1;" />');
      continue;
    }
    flushList();
    out.push(`<p style="margin:8px 0;line-height:1.75;">${inline(line, resolveUrl)}</p>`);
  }
  flushList();
  flushCode();
  return out.join('');
}
