#!/usr/bin/env python3
"""Parse paper/manuscript.md (built from stats.json) into a block list for build_docx.js.

Writes paper/docx_blocks.json. Run build_manuscript.py --final and 06_figures.py --final first.
"""
import json
import re
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
MD = (HERE / "manuscript.md").read_text()
AUTH = json.loads((ROOT / "AUTHORS.json").read_text())["authors"][0]


def inline(text):
    """Split markdown inline formatting into runs: **bold**, *italic*, `code`."""
    runs = []
    for tok in re.split(r"(\*\*.+?\*\*|`[^`]+`|(?<!\*)\*[^*\s][^*]*?\*(?!\*))", text):
        if not tok:
            continue
        if tok.startswith("**"):
            runs.append({"t": tok[2:-2], "b": True})
        elif tok.startswith("`"):
            runs.append({"t": tok[1:-1], "code": True})
        elif tok.startswith("*"):
            runs.append({"t": tok[1:-1], "i": True})
        else:
            runs.append({"t": tok})
    for r in runs:
        r["t"] = r["t"].replace("\\", "")
    return runs


def table_rows(lines):
    rows = [[c.strip() for c in ln.strip().strip("|").split("|")] for ln in lines]
    header, body = rows[0], rows[2:]
    aligns = ["right" if c.strip().endswith(":") else "left" for c in rows[1]]
    return header, body, aligns


blocks = []
lines = MD.splitlines()
i = 0
title_done = False
while i < len(lines):
    ln = lines[i]
    s = ln.strip()
    if not s or s in (":::",) or s.startswith("::: "):
        i += 1
        continue
    if s.startswith("# ") and not title_done:
        blocks.append({"type": "title", "text": s[2:]})
        blocks.append({"type": "author", "name": AUTH["name"],
                       "affil": "PhD Student, Applied Statistics and Research Methods, University of Northern Colorado, Greeley, Colorado, USA",
                       "orcid": AUTH["orcid"], "email": AUTH["email"]})
        title_done = True
        i += 1
        # skip the markdown author lines up to the keywords line
        while i < len(lines) and not lines[i].startswith("**Keywords"):
            i += 1
        continue
    if s.startswith("**Keywords:**"):
        blocks.append({"type": "keywords", "runs": inline(s)})
    elif s.startswith("## "):
        blocks.append({"type": "h1", "text": s[3:]})
    elif s.startswith("### "):
        blocks.append({"type": "h2", "text": s[4:]})
    elif re.match(r"\*\*Table [\dA]+\.\*\*", s):
        cap = inline(s)
        j = i + 1
        while j < len(lines) and not lines[j].strip().startswith("|"):
            j += 1
        tl = []
        while j < len(lines) and lines[j].strip().startswith("|"):
            tl.append(lines[j])
            j += 1
        h, b, al = table_rows(tl)
        blocks.append({"type": "table", "caption": cap, "header": h, "rows": b, "align": al})
        i = j
        continue
    elif s.startswith("!["):
        m = re.match(r"!\[\*\*(Figure \d\.)\*\* (.+)\]\((.+)\)", s)
        path = HERE / m.group(3)
        w, h = Image.open(path).size
        blocks.append({"type": "figure", "path": str(path), "label": m.group(1), "caption": inline(m.group(2)),
                       "px": [w, h]})
    elif s.startswith("- "):
        blocks.append({"type": "bullet", "runs": inline(s[2:])})
    elif re.match(r"\d+\. ", s) and blocks and any(bk.get("text") == "References" for bk in blocks[-30:] if bk["type"] == "h1"):
        n, rest = s.split(" ", 1)
        blocks.append({"type": "ref", "n": n, "runs": inline(rest)})
    else:
        # merge wrapped paragraph lines
        para = [s]
        while i + 1 < len(lines) and lines[i + 1].strip() and not re.match(r"(#|!\[|\||- |\*\*Table|:::)", lines[i + 1].strip()):
            i += 1
            para.append(lines[i].strip())
        blocks.append({"type": "p", "runs": inline(" ".join(para))})
    i += 1

(HERE / "docx_blocks.json").write_text(json.dumps(blocks, indent=1, ensure_ascii=False))
print(len(blocks), "blocks;", sum(b["type"] == "table" for b in blocks), "tables;",
      sum(b["type"] == "figure" for b in blocks), "figures;", sum(b["type"] == "ref" for b in blocks), "references")
