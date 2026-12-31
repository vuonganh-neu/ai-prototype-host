"""Render localized project cards and case study drawers from projects.json."""
from html import escape
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parent

def localized(item, key, lang, default=""):
    return escape(item.get(key, {}).get(lang, item.get(key, {}).get("en", default)))

def render(records, lang):
    cards = []
    vi = lang == "vi"
    for record in records:
        key, kind = escape(record["id"], quote=True), escape(record["category"], quote=True)
        name = localized(record,"name",lang)
        category = localized(record,"label",lang)
        outcome = localized(record,"outcome",lang)
        details = localized(record,"details",lang,outcome) or outcome
        role = localized(record,"role",lang)
        description = localized(record,"description",lang,details) or details
        company = escape(record["visual"]["company"])
        logo = escape(record["visual"]["mark"])
        tone = escape(record["visual"]["tone"],quote=True)
        action, close = ("Xem chi tiết","Đóng") if vi else ("View details","Close")
        info, result = ("Vai trò","Kết quả") if vi else ("Role","Outcome")
        description_label = "Mô tả dự án" if vi else "Project description"
        preview = "Nhận diện minh họa" if vi else "Illustrative identity"
        tech = "Công nghệ sử dụng" if vi else "Technology"
        tags = "".join(f"<li>{escape(tag)}</li>" for tag in record["tech"][lang])
        feature = "true" if record.get("featured") else "false"
        visual = f'<div class="project-visual" data-tone="{tone}"><span class="project-mark">{logo}</span><small>{preview}</small></div>'
        cards.append(f'''<article class="catalogue-card" id="{key}" data-category="{kind}" data-featured="{feature}">
{visual}
<div class="project-copy"><p class="eyebrow">{category}</p><h2>{name}</h2>
<p class="project-company">{company} · {role}</p><p class="catalogue-outcome">{outcome}</p>
<ul class="tech-tags">{tags}</ul>
<details><summary>{action}</summary><h3>{description_label}</h3><p>{description}</p><h3>{info}</h3><p>{role}</p><h3>{tech}</h3><ul class="tech-tags">{tags}</ul><h3>{result}</h3><p>{outcome}</p></details>
<button class="button secondary" type="button" data-open-dialog="case-{key}" aria-label="{action} · {name}" hidden>{action}</button></div>
<dialog class="side-drawer" id="case-{key}" aria-labelledby="title-{key}">
<header class="drawer-head"><div><p class="eyebrow">{category}</p><h2 id="title-{key}">{name}</h2><p>{company}</p></div>
<form method="dialog"><button class="button secondary" autofocus>{close}</button></form></header>
<div class="drawer-body">{visual}<section><h3>{description_label}</h3><p>{description}</p></section><section><h3>{info}</h3><p>{role}</p></section><section><h3>{tech}</h3><ul class="tech-tags">{tags}</ul></section><section><h3>{result}</h3><p>{outcome}</p></section></div>
<form class="drawer-foot" method="dialog"><button class="button secondary">{close}</button></form></dialog>
</article>''')
    return "\n".join(cards)

def refresh():
    records = json.loads((ROOT / 'projects.json').read_text(encoding='utf-8'))["projects"]
    ids = [project["id"] for project in records]
    if len(ids) != len(set(ids)) or any(not re.fullmatch(r'[a-z0-9-]+', key) for key in ids):
        raise ValueError("Project IDs must be unique lowercase slugs.")
    for lang,name in [('en','index.html'),('vi','index.vi.html')]:
        path=ROOT/name
        source=path.read_text(encoding='utf-8')
        content=re.sub(r'(<!-- projects:start -->).*?(<!-- projects:end -->)',
            lambda m:m[1]+'\n'+render(records,lang)+'\n'+m[2],source,count=1,flags=re.S)
        path.write_text(content,encoding='utf-8')

if __name__=='__main__':
    refresh()
