import { chromium } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function markdownToHtml(md) {
  const lines = md.split(/\r?\n/);
  let html = '';
  let inCode = false;
  let inTable = false;
  let inList = false;

  const closeList = () => {
    if (inList) {
      html += '</ul>\n';
      inList = false;
    }
  };
  const closeTable = () => {
    if (inTable) {
      html += '</tbody></table>\n';
      inTable = false;
    }
  };

  const inlineFormat = (text) => {
    let out = escapeHtml(text);
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    return out;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      closeList();
      closeTable();
      if (!inCode) {
        inCode = true;
        html += '<pre><code>';
      } else {
        inCode = false;
        html += '</code></pre>\n';
      }
      continue;
    }
    if (inCode) {
      html += escapeHtml(line) + '\n';
      continue;
    }

    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      closeList();
      const cells = line.trim().slice(1, -1).split('|').map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
      if (!inTable) {
        inTable = true;
        html += '<table><thead><tr>' + cells.map((c) => `<th>${inlineFormat(c)}</th>`).join('') + '</tr></thead><tbody>\n';
      } else {
        html += '<tr>' + cells.map((c) => `<td>${inlineFormat(c)}</td>`).join('') + '</tr>\n';
      }
      continue;
    } else {
      closeTable();
    }

    if (/^#{1,6}\s+/.test(line)) {
      closeList();
      const level = line.match(/^(#+)/)[1].length;
      const content = line.replace(/^#+\s+/, '');
      html += `<h${level}>${inlineFormat(content)}</h${level}>\n`;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      closeList();
      html += '<hr/>\n';
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      if (!inList) {
        inList = true;
        html += '<ul>\n';
      }
      const content = line.replace(/^\s*[-*]\s+/, '');
      html += `<li>${inlineFormat(content)}</li>\n`;
      continue;
    } else {
      closeList();
    }

    if (line.trim() === '') {
      continue;
    }

    if (line.trim().startsWith('>')) {
      html += `<blockquote>${inlineFormat(line.trim().replace(/^>\s?/, ''))}</blockquote>\n`;
      continue;
    }

    html += `<p>${inlineFormat(line)}</p>\n`;
  }

  closeList();
  closeTable();
  return html;
}

const files = [
  'MAIN_REPORT.md',
  'AI_AUDIT_AND_CRITIQUE.md',
  'BUG_REPORT.md',
];

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  for (const file of files) {
    const mdPath = path.resolve(process.cwd(), file);
    if (!fs.existsSync(mdPath)) continue;
    const md = fs.readFileSync(mdPath, 'utf-8');
    const bodyHtml = markdownToHtml(md);
    const fullHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11pt; line-height: 1.55; color: #1f2937; margin: 0; padding: 0; }
  h1 { font-size: 20pt; color: #111827; border-bottom: 2px solid #2563eb; padding-bottom: 6px; margin-top: 0; }
  h2 { font-size: 14pt; color: #1d4ed8; margin-top: 22px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
  h3 { font-size: 11.5pt; color: #1f2937; margin-top: 14px; }
  table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 9.5pt; }
  th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #eff6ff; font-weight: 600; color: #1e3a8a; }
  code { background: #f3f4f6; padding: 1px 4px; border-radius: 3px; font-family: Consolas, monospace; font-size: 9.5pt; }
  pre { background: #111827; color: #f9fafb; padding: 10px 12px; border-radius: 6px; overflow-x: auto; font-size: 8.5pt; line-height: 1.4; }
  pre code { background: transparent; color: inherit; padding: 0; }
  blockquote { border-left: 4px solid #2563eb; background: #eff6ff; padding: 8px 12px; margin: 10px 0; color: #1e3a8a; }
  ul { margin: 6px 0 10px 18px; }
  li { margin-bottom: 4px; }
  hr { border: 0; border-top: 1px solid #e5e7eb; margin: 18px 0; }
</style>
</head>
<body>${bodyHtml}</body>
</html>`;

    await page.setContent(fullHtml, { waitUntil: 'load' });
    const pdfPath = mdPath.replace(/\.md$/i, '.pdf');
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      margin: { top: '16mm', right: '14mm', bottom: '16mm', left: '14mm' },
      printBackground: true,
    });
    console.log(`Exported ${path.basename(pdfPath)}`);
  }

  await browser.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
