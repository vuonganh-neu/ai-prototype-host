"""Compose static V1 page shells from the localized fragments in 00-layout/v1."""
from pathlib import Path
import re

KIT=Path(__file__).resolve().parent
PROJECT=KIT.parent.parent

def render(path):
    source=path.read_text(encoding='utf-8')
    screen=path.parent.parent.name
    lang='vi' if path.name.endswith('.vi.html') else 'en'
    suffix='.vi.html' if lang=='vi' else '.html'
    surface='owner' if 'data-surface="owner"' in source else 'public'
    peer='article' if path.name.startswith('article') else 'index'
    navbar=screen!='16-admin-login'
    def fragment(key):
        return (KIT/f'{key}{suffix}').read_text(encoding='utf-8').strip()
    head=(KIT/'head.html').read_text(encoding='utf-8').strip()
    skip=fragment('header/skip')
    header=fragment('header/'+surface)
    language=fragment('header/language').replace('@PAGE@',peer)
    menu=fragment('menu/'+surface) if navbar else ''
    footer=fragment('footer/'+surface)
    if screen=='15-recruiter-login':
        header=re.sub(r'<a class="account-button"[^>]*>.*?</a>','',header,flags=re.S)
    if screen=='16-admin-login':
        header=re.sub(r'<a class="account-button"[^>]*>.*?</a>','',header,flags=re.S)
    menu=re.sub(r'data-menu-screen="([^"]+)"',lambda m:m[0]+(' aria-current="page"' if screen==m[1] else ''),menu)
    header=header.replace('@NAV@',menu if surface=='public' else '').replace('@LANGUAGE@',language)
    shell=skip+'\n'+header+('\n'+menu if surface=='owner' and navbar else '')+'\n'
    source=re.sub(r'<!-- shell:head -->.*?<!-- /shell:head -->',
                  lambda _:f'<!-- shell:head -->\n{head}\n<!-- /shell:head -->',source,flags=re.S,count=1)
    source=re.sub(r'<!-- shell:header -->.*?<!-- /shell:header -->',
                  lambda _:f'<!-- shell:header -->\n{shell}<!-- /shell:header -->',source,flags=re.S,count=1)
    source=re.sub(r'<!-- shell:footer -->.*?<!-- /shell:footer -->',
                  lambda _:f'<!-- shell:footer -->\n{footer}\n<!-- /shell:footer -->',source,flags=re.S,count=1)
    path.write_text(source,encoding='utf-8')

def generate(project=PROJECT):
    for path in sorted(project.glob('[0-9][0-9]-*/v1/*.html')):
        render(path)

if __name__=='__main__':
    generate()
