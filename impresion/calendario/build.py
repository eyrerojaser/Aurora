import calendar, datetime as dt, html
MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
DIAS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
def nth(y,m,wd,n):  # n-ésimo día de la semana (0=lunes) del mes
    d=dt.date(y,m,1); c=0
    while True:
        if d.weekday()==wd:
            c+=1
            if c==n: return d
        d+=dt.timedelta(1)
FER={}
def f(d,t): FER[d]=t
for y in (2027,2028):
    f(dt.date(y,1,1),'Año Nuevo'); f(dt.date(y,1,6),'Día de Reyes'); f(dt.date(y,2,14),'San Valentín'); f(dt.date(y,3,8),'Día de la Mujer')
    f(nth(y,5,6,2),'Día de las Madres'); f(nth(y,6,6,3),'Día del Padre'); f(dt.date(y,7,4),'Independencia')
    f(dt.date(y,10,31),'Halloween'); f(nth(y,11,3,4),'Acción de Gracias'); f(dt.date(y,12,24),'Nochebuena'); f(dt.date(y,12,25),'Navidad'); f(dt.date(y,12,31),'Fin de año')
f(dt.date(2027,3,28),'Pascua'); f(dt.date(2028,4,16),'Pascua')
MOTIVOS={
'corazon':'<path d="M60 104 C 20 76, 6 52, 18 32 C 28 16, 50 16, 60 34 C 70 16, 92 16, 102 32 C 114 52, 100 76, 60 104 Z"/><path d="M60 94 C 28 72, 16 52, 26 36 C 34 24, 50 25, 60 42 C 70 25, 86 24, 94 36 C 104 52, 92 72, 60 94 Z" stroke-width="1.1" opacity=".7"/>',
'corona':'<path d="M22 86 L 14 38 L 38 60 L 60 24 L 82 60 L 106 38 L 98 86 Z"/><path d="M22 96 L 98 96 M24 86 L 96 86"/><circle cx="14" cy="34" r="5"/><circle cx="60" cy="19" r="5.5"/><circle cx="106" cy="34" r="5"/><circle cx="60" cy="74" r="4.5"/><circle cx="40" cy="76" r="3"/><circle cx="80" cy="76" r="3"/>',
'libro':'<path d="M60 40 C 46 30, 28 28, 12 32 L 12 92 C 28 88, 46 90, 60 100 C 74 90, 92 88, 108 92 L 108 32 C 92 28, 74 30, 60 40 Z"/><path d="M60 40 L 60 100"/><path d="M22 46 C 34 44, 46 46, 52 50 M22 58 C 34 56, 46 58, 52 62 M22 70 C 34 68, 46 70, 52 74 M68 50 C 74 46, 86 44, 98 46 M68 62 C 74 58, 86 56, 98 58 M68 74 C 74 70, 86 68, 98 70" stroke-width="1.1" opacity=".75"/>',
'taza':'<path d="M24 50 L 92 50 C 92 78, 78 94, 58 94 C 38 94, 24 78, 24 50 Z"/><path d="M92 58 C 108 56, 110 76, 90 78"/><path d="M14 100 C 40 108, 76 108, 102 100"/><path d="M44 40 C 38 32, 50 26, 44 16 M60 40 C 54 32, 66 26, 60 16 M76 40 C 70 32, 82 26, 76 16" stroke-width="1.3" opacity=".8"/>',
'luna':'<path d="M70 18 C 44 22, 28 44, 30 66 C 32 90, 54 106, 78 102 C 60 96, 48 80, 48 60 C 48 40, 58 26, 70 18 Z"/><path d="M92 30 L 94 38 L 102 40 L 94 42 L 92 50 L 90 42 L 82 40 L 90 38 Z M100 64 L 101 68 L 105 69 L 101 70 L 100 74 L 99 70 L 95 69 L 99 68 Z" stroke-width="1.2"/>',
'llave':'<circle cx="34" cy="60" r="18"/><circle cx="34" cy="60" r="9" stroke-width="1.2"/><path d="M52 60 L 106 60 M90 60 L 90 74 M100 60 L 100 70"/><path d="M18 40 C 10 34, 14 24, 22 28 M18 80 C 10 86, 14 96, 22 92" stroke-width="1.2" opacity=".8"/>',
'estrella':'<path d="M60 14 C 64 44, 76 56, 106 60 C 76 64, 64 76, 60 106 C 56 76, 44 64, 14 60 C 44 56, 56 44, 60 14 Z"/><path d="M96 18 C 97 26, 100 29, 108 30 C 100 31, 97 34, 96 42 C 95 34, 92 31, 84 30 C 92 29, 95 26, 96 18 Z" stroke-width="1.2"/>',
'sobre':'<rect x="14" y="30" width="92" height="62" rx="3"/><path d="M14 32 L 60 66 L 106 32"/><path d="M60 86 C 50 79, 46 73, 50 68 C 53 64, 58 65, 60 69 C 62 65, 67 64, 70 68 C 74 73, 70 79, 60 86 Z" stroke-width="1.3"/>',
'flor':'<path d="M60 100 L 60 58"/><path d="M60 80 C 48 78, 40 70, 40 62 C 50 64, 58 70, 60 80 Z M60 74 C 72 72, 80 64, 80 56 C 70 58, 62 64, 60 74 Z" stroke-width="1.3"/><path d="M60 58 C 46 58, 38 46, 42 34 C 48 40, 54 38, 60 30 C 66 38, 72 40, 78 34 C 82 46, 74 58, 60 58 Z"/><path d="M50 40 C 54 46, 66 46, 70 40" stroke-width="1.1" opacity=".75"/>',
}
MESES_CAL=[(2027,m) for m in range(2,13)]+[(2028,m) for m in range(1,8)]
FRASES=[('Ámate\nprimero','corazon'),('Florece\na tu ritmo','flor'),('Eres suficiente,\ntal como eres','estrella'),('Tu corona\nno se negocia','corona'),
('Descansar también\nes avanzar','taza'),('Brilla sin\npedir permiso','estrella'),('Lee tu historia\ncon orgullo','libro'),('Nuevos comienzos\nte esperan','llave'),
('Suelta\nlo que pesa','luna'),('Agradece y\nrecibe con amor','sobre'),('Celebra todo\nlo que lograste','corona'),('Este año también\nes tuyo','estrella'),
('El amor\nempieza en ti','corazon'),('Mujer que sana,\nmujer que florece','flor'),('Confía en\ntu proceso','luna'),('Naciste\nreina','corona'),
('Tu paz es\ntu prioridad','taza'),('Sigue escribiendo\ntu historia','libro')]
def motivo(n,size=120,cls='mot'):
    return f'<svg class="{cls}" viewBox="0 0 120 120" width="{size}" height="{size}"><g fill="none" stroke="url(#oro)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">{MOTIVOS[n]}</g></svg>'
def lamina(i,y,m):
    fr,mo=FRASES[i]; e=f'a/esquina-{m-1}.webp'
    return f'''<section class="pg lam"><img class="esq a" src="{e}"><img class="esq b" src="{e}">
      <div class="centro"><div class="mesl">{MESES[m-1]} · {y}</div>{motivo(mo,130)}
      <div class="frase">{html.escape(fr).replace(chr(10),'<br>')}</div><div class="orn"><span>✦</span></div></div></section>'''
def rejilla(y,m):
    cal=calendar.Calendar(firstweekday=6); sem=cal.monthdatescalendar(y,m)
    filas=''.join('<tr>'+''.join(
        (f'<td class="{"dom " if d.weekday()==6 else ""}{"fer" if d in FER else ""}"><b>{d.day}</b>'+(f'<i>{FER[d]}</i>' if d in FER else '')+'</td>') if d.month==m else '<td class="fuera"></td>'
        for d in s)+'</tr>' for s in sem)
    return f'''<section class="pg rej"><div class="cab"><div class="tit"><span class="mesg">{MESES[m-1].capitalize()}</span><span class="anio">{y}</span></div>
      <div class="int"><small>Mi intención del mes</small><div class="ln"></div><div class="ln"></div></div></div>
      <table class="cal f{len(sem)}"><thead><tr>{''.join(f'<th>{d}</th>' for d in DIAS)}</tr></thead><tbody>{filas}</tbody></table>
      <div class="pie">{motivo('corona',22,'mini')}<span>Nació la Reina</span></div></section>'''
portada=f'''<section class="pg port"><img class="rm a" src="a/ramo-4.webp"><img class="rm b" src="a/ramo-5.webp">
  <div class="centro">{motivo('corona',150)}<div class="t1">Mi año</div><div class="t2">de reina</div>
  <div class="anos">2027 · 2028</div><div class="sub">18 meses · febrero 2027 a julio 2028</div>
  <div class="nombre"><span>Este año es de</span><div class="ln"></div></div></div><div class="marca">Nació la Reina</div></section>'''
contra=f'''<section class="pg contra"><div class="centro">{motivo('corona',90)}<div class="t2" style="font-size:64px">Nació la Reina</div>
  <p>Para la mujer que se elige cada día.</p><div class="orn"><span>✦</span></div><p class="web">naciolareina.com</p></div></section>'''
pags=[portada]
for i,(y,m) in enumerate(MESES_CAL): pags+= [lamina(i,y,m), rejilla(y,m)]
pags.append(contra)
css=open('cal.css').read()
open('cal.html','w').write(f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9C7A3A"/><stop offset=".45" stop-color="#D9BC7C"/><stop offset=".7" stop-color="#B8924E"/><stop offset="1" stop-color="#8E6C2E"/></linearGradient></defs></svg>
{''.join(pags)}</body></html>''')
print(len(pags),'páginas')
