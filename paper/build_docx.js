// Build paper/PH-MissBench_preprint.docx from paper/docx_blocks.json (see build_docx_blocks.py).
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, AlignmentType,
  WidthType, BorderStyle, ShadingType, HeadingLevel, LevelFormat, Footer, PageNumber, TabStopType,
  ExternalHyperlink,
} = require("docx");

const HERE = __dirname;
const blocks = JSON.parse(fs.readFileSync(path.join(HERE, "docx_blocks.json"), "utf8"));
const FONT = "Times New Roman", HFONT = "Arial", SIZE = 22; // 11 pt
const TEXT_W = 9360; // 6.5 in at 1-in margins on US Letter

function runs(rs, extra = {}) {
  const out = [];
  for (const r of rs) {
    const base = { text: r.t, bold: r.b || extra.bold, italics: r.i || extra.italics, size: extra.size,
                   font: r.code ? "Courier New" : undefined };
    // turn bare URLs into hyperlinks
    const parts = r.t.split(/(https?:\/\/[^\s);,]+[^\s);,.])/);
    for (const p of parts) {
      if (!p) continue;
      if (/^https?:\/\//.test(p)) {
        out.push(new ExternalHyperlink({ link: p, children: [new TextRun({ ...base, text: p, style: "Hyperlink" })] }));
      } else out.push(new TextRun({ ...base, text: p }));
    }
  }
  return out;
}

const thin = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const thick = { style: BorderStyle.SINGLE, size: 10, color: "000000" };
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };

function colWidths(b) {
  const n = b.header.length;
  const h = b.header.join(" ");
  if (/AUPRC/.test(h)) return [900, 900, 2340, 2340, 1440, 1440];            // baselines
  if (/^Stage/.test(b.header[0])) return [3960, 1800, 1800, 1800];           // cohort flow
  if (/^Field/.test(b.header[0])) return [1800, 3600, 1320, 1320, 1320];     // predictors
  return Array(n).fill(Math.floor(TEXT_W / n));
}

function table(b) {
  const widths = colWidths(b);
  const total = widths.reduce((a, c) => a + c, 0);
  const keep = b.rows.length <= 15;   // keep short tables on one page
  const mk = (cells, isHead, isLast) => new TableRow({
    tableHeader: isHead,
    cantSplit: true,
    children: cells.map((c, k) => new TableCell({
      width: { size: widths[k], type: WidthType.DXA },
      margins: { top: 40, bottom: 40, left: 80, right: 80 },
      borders: { top: isHead ? thick : none, bottom: isHead ? thin : (isLast ? thick : none), left: none, right: none },
      children: [new Paragraph({
        alignment: b.align[k] === "right" ? AlignmentType.RIGHT : AlignmentType.LEFT,
        spacing: { before: 0, after: 0 },
        keepNext: keep && !isLast,
        children: runs([{ t: c.replace(/^`|`$/g, ""), code: /^`.*`$/.test(c) }], { size: 18, bold: isHead }),
      })],
    })),
  });
  const rows = [mk(b.header, true, false), ...b.rows.map((r, idx) => mk(r, false, idx === b.rows.length - 1))];
  return [
    new Paragraph({ keepNext: true, spacing: { before: 200, after: 80 }, children: runs(b.caption, { size: 20 }) }),
    new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths, rows }),
    new Paragraph({ spacing: { after: 120 }, children: [] }),
  ];
}

function figure(b) {
  const maxW = 5.2 * 96, maxH = 7.0 * 96; // px at 96 dpi
  let [w, h] = b.px;
  const scale = Math.min(maxW / w, maxH / h);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 200, after: 80 },
      children: [new ImageRun({ type: "png", data: fs.readFileSync(b.path),
                                transformation: { width: Math.round(w * scale), height: Math.round(h * scale) },
                                altText: { title: b.label, description: b.caption.map(r => r.t).join(""), name: b.label } })],
    }),
    new Paragraph({ spacing: { after: 240 }, children: [new TextRun({ text: b.label + " ", bold: true, size: 20 }), ...runs(b.caption, { size: 20 })] }),
  ];
}

const children = [];
for (const b of blocks) {
  switch (b.type) {
    case "title":
      children.push(new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, spacing: { after: 240 },
        children: [new TextRun({ text: b.text })] }));
      break;
    case "author":
      children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
        children: [new TextRun({ text: b.name, bold: true, size: 24 })] }));
      children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
        children: [new TextRun({ text: b.affil, size: 20 })] }));
      children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 },
        children: [new TextRun({ text: "ORCID: ", size: 20 }),
          new ExternalHyperlink({ link: "https://orcid.org/" + b.orcid, children: [new TextRun({ text: b.orcid, style: "Hyperlink", size: 20 })] }),
          new TextRun({ text: "  ·  Correspondence: " + b.email, size: 20 })] }));
      break;
    case "keywords":
      children.push(new Paragraph({ spacing: { after: 200 }, children: runs(b.runs) }));
      break;
    case "h1":
      children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, keepNext: true, children: [new TextRun(b.text)] }));
      break;
    case "h2":
      children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, keepNext: true, children: [new TextRun(b.text)] }));
      break;
    case "p":
      children.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 140 }, children: runs(b.runs) }));
      break;
    case "bullet":
      children.push(new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 80 }, children: runs(b.runs) }));
      break;
    case "ref":
      children.push(new Paragraph({ indent: { left: 440, hanging: 440 }, spacing: { after: 80 },
        tabStops: [{ type: TabStopType.LEFT, position: 440 }],
        children: [new TextRun({ text: b.n + "\t", size: 20 }), ...runs(b.runs, { size: 20 })] }));
      break;
    case "table":
      children.push(...table(b));
      break;
    case "figure":
      children.push(...figure(b));
      break;
  }
}

const doc = new Document({
  creator: "Selorm Buaka",
  title: blocks.find(b => b.type === "title").text,
  styles: {
    default: { document: { run: { font: FONT, size: SIZE } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", run: { font: HFONT, size: 34, bold: true, color: "1F2A44" } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: HFONT, size: 26, bold: true, color: "1F2A44" }, paragraph: { spacing: { before: 320, after: 140 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: HFONT, size: 22, bold: true, color: "1F2A44" }, paragraph: { spacing: { before: 220, after: 100 }, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•",
    alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
      children: [new TextRun({ children: [PageNumber.CURRENT], size: 18 })] })] }) },
    children,
  }],
});

Packer.toBuffer(doc).then(buf => {
  const out = path.join(HERE, "PH-MissBench_preprint.docx");
  fs.writeFileSync(out, buf);
  console.log("wrote", out);
});
