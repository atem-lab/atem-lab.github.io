"""The German of the scene North Star's page draws: cards, lists, tasks, the agent's answer (see scripts/de.py).

The scene is built by the page's script from quoted texts. WORDS gives each English text its German; every place
the text stands quoted in the script is changed. PIECES are the texts that stand inside a longer piece of markup,
and the places where a card's kind (customer, problem...) or a canvas' kind (plane, table...) is shown: those names
are also what the script looks colours and drawings up by, so only what is shown is changed (through KINDS).
A quoted text in the script that looks like words (more than one, or a capital first) and is in neither WORDS nor SAME
stops the run: a new English text does not stay English by accident. One lower-case word alone cannot be told from
the script's own names, so look for those yourself.

The pieces have fixed sizes: after changing a text, look at the page (a longer word may not fit its chip).
"""
import re

PAGES = ('north-star/index.html',)

# Shown names for the kinds the script works with.
KINDS = ("const KIND = { customer: 'Kunde', problem: 'Problem', idea: 'Idee', feature: 'Feature', competitor: 'Rivale', "
         "plane: 'Fläche', table: 'Tabelle', matrix: 'Matrix', deck: 'Stapel', timeline: 'Zeitplan', docs: 'Doku' }; ")

# (English, German, how many times)
PIECES = [
    ("const TONE = {", KINDS + "const TONE = {", 1),
    ('<span class="pill">${k}</span>', '<span class="pill">${KIND[k]}</span>', 2),
    ('<span class="pill" style="--t:${TONE[k]}">${k}</span>', '<span class="pill" style="--t:${TONE[k]}">${KIND[k]}</span>', 2),
    ('</svg>${k}</i>', '</svg>${KIND[k]}</i>', 1),
    ('<span>${k}</span><span>${s}</span>', '<span>${KIND[k]}</span><span>${s}</span>', 1),
    ('<u style="text-decoration:none">hypothesis</u>', '<u style="text-decoration:none">Hypothese</u>', 1),
    ('<span class="pill">rival</span>', '<span class="pill">Rivale</span>', 1),
    ('<span class="pill">feature</span>', '<span class="pill">Feature</span>', 1),
    ('<small>feature</small>Portion counter', '<small>Feature</small>Portionszähler', 1),
    ('<u>planned</u>', '<u>geplant</u>', 1),
    ('<span>quick wins</span>', '<span>Quick Wins</span>', 1),
    ('<span>big bets</span>', '<span>große Wetten</span>', 1),
    ('<span>to do</span>', '<span>offen</span>', 1),
    ('<span>doing</span>', '<span>in Arbeit</span>', 1),
    ('<span>done</span>', '<span>erledigt</span>', 1),
    ('width:300px">Permit</div>', 'width:300px">Genehmigung</div>', 1),
    ('width:380px">Order cut-off</div>', 'width:380px">Bestellschluss</div>', 1),
    ('width:560px">Two-week pilot</div>', 'width:560px">Zwei-Wochen-Pilot</div>', 1),
    ('<span class="pill">package</span>Launch at Factory<em>', '<span class="pill">Paket</span>Start in der Factory<em>', 1),
    ('<mark>@Jonas</mark> can we test this with five cooks?', '<mark>@Jonas</mark> können wir das mit fünf Köchen testen?', 1),
    ('<span>apply</span><span>discard</span>', '<span>anwenden</span><span>verwerfen</span>', 1),
    ("['m 26', 't 27', 'w 28', 't 29', 'f 30']", "['mo 26', 'di 27', 'mi 28', 'do 29', 'fr 30']", 1),
]

WORDS = {
    # the three first cards, and what speaks for them
    'Office workers': 'Büroangestellte',
    'Delivery lunch is greasy and costs €14': 'Liefer-Mittagessen ist fettig und kostet 14 €',
    'Home cooks sell tomorrow’s lunch': 'Hobbyköche verkaufen Essen von morgen',
    '“€14 for a soggy wrap”': '„14 € für einen matschigen Wrap“',
    '31 of 40 order in twice a week': '31 von 40 bestellen zweimal pro Woche',
    'The queue is gone by 12:30': 'Um 12:30 ist die Schlange weg',
    'interview': 'Interview', 'data': 'Daten', 'observation': 'Beobachtung',
    'hypothesis': 'Hypothese', 'testing': 'im Test', 'validated': 'bestätigt', 'planned': 'geplant',
    'FOR': 'FÜR', 'SOLVES': 'LÖST', 'PART OF': 'TEIL VON',
    # the list and the plane
    'Pre-order by 9 pm': 'Vorbestellen bis 21 Uhr',
    'Portion counter': 'Portionszähler',
    'Pickup shelf with a QR code': 'Abholregal mit QR-Code',
    'Offices without a canteen': 'Büros ohne Kantine',
    'Fees eat €4.70 an order': 'Gebühren fressen 4,70 € pro Bestellung',
    'A pickup shelf in each lobby': 'Ein Abholregal in jeder Lobby',
    'It arrives cold': 'Es kommt kalt an',
    'Send the count at nine': 'Anzahl um neun senden',
    # tasks and talk
    'Ask which permit cooks need': 'Klären, welche Genehmigung Köche brauchen',
    'Price it: €39 or €45 a week': 'Preis: 39 € oder 45 € pro Woche',
    'Write the allergen list': 'Allergenliste schreiben',
    'Order cut-off from 8 to 9 pm': 'Bestellschluss von 20 auf 21 Uhr',
    'Order cut-off to 9 pm': 'Bestellschluss auf 21 Uhr',
    'Test it with five cooks': 'Mit fünf Köchen testen',
    'Sign up five more cooks': 'Fünf weitere Köche gewinnen',
    'Interview 12 office workers': '12 Büroangestellte befragen',
    'Two-week pilot': 'Zwei-Wochen-Pilot',
    'Home cooks': 'Hobbyköche', 'Weekly plan': 'Wochenplan', 'Labels': 'Etiketten', 'Pre-order': 'Vorbestellen',
    'Lunch': 'Mittag', 'Tomorrow’s lunch': 'Essen von morgen', 'Counter': 'Zähler',
    'tue': 'di', 'mon': 'mo', 'thu': 'do', 'fri': 'fr', 'wed': 'mi', '1 nov': '1. nov', 'done': 'erledigt',
    'can we test this with five cooks?': 'können wir das mit fünf Köchen testen?',
    'On it. Friday.': 'Mach ich. Freitag.',
    'Nobody walks fifteen minutes.': 'Niemand läuft fünfzehn Minuten.',
    'Could pickup be in their lobby?': 'Abholung in ihrer Lobby?',
    # the canvases
    'Home cooks sell': 'Hobbyköche verkaufen', 'Lunch costs €14': 'Mittag: 14 €', 'Shelf': 'Regal',
    'Send at nine': 'Um neun senden', 'Pickup shelf': 'Abholregal', 'Allergen labels': 'Allergen-Etiketten',
    'Rivals': 'Rivalen', 'Priorities': 'Prioritäten', 'Launch': 'Start', 'Days': 'Tage', 'Money': 'Geld',
    'Research': 'Recherche', 'Cooks': 'Köche',
    'Ask which permit': 'Genehmigung klären', 'Price it': 'Preis festlegen', 'Cut-off': 'Bestellschluss',
    'Interview 12': '12 befragen', 'Order cut-off': 'Bestellschluss', 'Five cooks': 'Fünf Köche',
    'Sign up cooks': 'Köche gewinnen', 'Permit': 'Genehmigung', 'Permits': 'Genehmigungen', 'Survey': 'Umfrage',
    'Team leads': 'Teamleiter', 'Fees eat €4.70': 'Gebühren: 4,70 €', 'Team order': 'Teambestellung',
    'Food thrown away': 'Essen weggeworfen', 'Tell them tonight': 'Heute Abend Bescheid', 'Ratings': 'Bewertungen',
    'Tips': 'Trinkgeld',
    'Twelve people, three offices.': 'Zwölf Leute, drei Büros.',
    'Fees before any food.': 'Gebühren vor dem Essen.',
    'Private kitchens may sell.': 'Private Küchen dürfen verkaufen.',
    'Where the €14 goes': 'Wohin die 14 € gehen',
    'you': 'du',
    # one card, and everything behind it
    'evidence': 'Belege', 'documents': 'Dokumente', 'talk': 'Gespräche', 'tasks and plan': 'Aufgaben und Plan',
    '11 of 12 cooks guess portions': '11 von 12 Köchen schätzen Portionen',
    '“I threw away four boxes”': '„Ich habe vier Boxen weggeworfen“',
    '9 pm is when they plan': 'Um 21 Uhr planen sie',
    'Interviews: how cooks plan': 'Interviews: wie Köche planen',
    'Permit, private kitchens': 'Genehmigung, private Küchen',
    'Lena: they plan on paper': 'Lena: sie planen auf Papier',
    'Ayla: test it with five?': 'Ayla: mit fünf testen?',
    'Jonas: on it, Friday': 'Jonas: mach ich, Freitag',
    'Test with five cooks · fri': 'Mit fünf Köchen testen · fr',
    'Send at nine sharp · wed': 'Punkt neun senden · mi',
    'Quick win, score 9.0': 'Quick Win, Score 9.0',
    'Cooks guess portions': 'Köche schätzen Portionen',
    '11 of 12 cooks signed up': '11 von 12 Köchen sind dabei',
    'A weekly plan': 'Ein Wochenplan',
    # what the agent reads, asks and answers
    '“nobody walks fifteen minutes”': '„niemand läuft fünfzehn Minuten“',
    'fees make €4.70 before food': '4,70 € Gebühren vor dem Essen',
    'Permit, Neukölln': 'Genehmigung, Neukölln',
    'c2 for c1': 'c2 für c1', 'c3 solves c2': 'c3 löst c2', 'part of c3': 'Teil von c3',
    'Interviews: offices': 'Interviews: Büros',
    'order cut-off, 9 pm': 'Bestellschluss, 21 Uhr',
    'Wegbote has no pickup': 'Wegbote hat keine Abholung',
    'a pickup shelf in each lobby?': 'ein Abholregal in jeder Lobby?',
    '31 of 40': '31 von 40',
    'canteen queue gone by 12:30': 'Kantinenschlange um 12:30 weg',
    'Portion counter · P1': 'Portionszähler · P1',
    'quick win': 'Quick Win', 'due friday': 'fällig Freitag',
    'private kitchens may sell if registered': 'private Küchen dürfen angemeldet verkaufen',
    'Ayla: could it be in their lobby?': 'Ayla: geht es in ihrer Lobby?',
    'weekly plan, €39 or €45': 'Wochenplan, 39 € oder 45 €',
    'two-week pilot': 'Zwei-Wochen-Pilot', 'score 9.0': 'Score 9.0', 'Stubenkoch: full': 'Stubenkoch: voll',
    'guess': 'Vermutung', 'documented': 'belegt', 'Jonas: friday': 'Jonas: Freitag', 'allergen list': 'Allergenliste',
    'Orders close at nine': 'Bestellschluss um neun',
    'cooks shop after work': 'Köche kaufen nach Feierabend ein',
    'Factory, 3rd floor': 'Factory, 3. Stock', 'f3 open': 'f3 offen', 'nobody covers it': 'niemand deckt das ab',
    '12 people, 3 offices': '12 Leute, 3 Büros', 'survey': 'Umfrage', '€14 or more': '14 € oder mehr',
    'contradicts': 'widerspricht',
    'three weeks, €3,000. what kills this first?': 'drei Wochen, 3.000 €. woran scheitert das zuerst?',
    'document · d1': 'Dokument · d1',
    '7 of 12: “I won’t walk”': '7 von 12: „Ich laufe nicht“',
    'thread · tuesday': 'Thread · Dienstag',
    'Ayla: what if it’s in their lobby?': 'Ayla: und wenn es in ihrer Lobby ist?',
    'plan': 'Plan',
    'Shelf: €2,100, week one': 'Regal: 2.100 €, Woche eins',
    'Test: lobby pickup, two offices': 'Test: Lobby-Abholung, zwei Büros',
    '3 tasks: Ayla, Jonas, Lena': 'Aufgaben: Ayla, Jonas, Lena',
    'mon to fri': 'mo–fr',
    '“People will walk”': '„Die Leute laufen“',
    'contradicted ×7': 'widerlegt ×7',
    '€180': '180 €',
    'The walk. ': 'Am Fußweg. ',
    'Three features rest on people picking up, and in ': 'Drei Features setzen voraus, dass die Leute abholen, und in ',
    ' seven of twelve said they won’t walk. Ayla saw it on Tuesday, in a thread. ':
        ' sagten sieben von zwölf, dass sie nicht laufen. Ayla hat es am Dienstag gesehen, in einem Thread. ',
    'Nobody has tested it, and the shelf eats €2,100 of your budget.': 'Niemand hat das getestet, und das Regal frisst 2.100 € deines Budgets.',
    ' So I’d test lobbies first. It costs €180 and one week.': ' Ich würde also zuerst Lobbys testen. Das kostet 180 € und eine Woche.',
}

# Quoted texts that are the same in German: names, initials, and what is no text at all.
SAME = {
    'Ayla', 'Jonas', 'Lena', 'Lunchpost', 'Stubenkoch', 'Topfretter', 'Wegbote', 'AD', 'JW', 'LH', 'YO', 'Features',
    'Interviews', 'Pilot', 'd1 Interviews', 'Lena, 14:02', 'North Star', 'JetBrains Mono', 'P1 → P3',
    'm 26', 't 27', 'w 28', 't 29', 'f 30',  # the days: changed in PIECES
}

LITERAL = re.compile(r"'((?:[^'\\\n]|\\.)*)'")
# Looks like words: a capital letter or a space next to letters, and not markup, a selector, a path or an SVG path.
WORDY = re.compile(r"(^|[\s“„@>])[A-ZÄÖÜ][a-zäöü]|[a-zäöü,.:] [a-zäöü0-9€“]|[0-9] [a-zäöü]")
NOT_TEXT = re.compile(r"^(<|\.|/|#|M\d|[a-z]+ [a-z]+$)|^[a-z-]+(:| [a-z-]+:)|px|\$\{")


def german(text, where, Changed):
    at = text.index('<script type="module"')
    head, script = text[:at], text[at:]
    wrong = []
    # Every quoted text of the English script is known: translated, the same in German, or no text at all.
    for s in sorted({m.group(1) for m in LITERAL.finditer(script)}):
        if s not in WORDS and s not in SAME and WORDY.search(s) and not NOT_TEXT.search(s):
            wrong.append(f'{where} (scene): a text with no German (add it to WORDS or SAME in scripts/de/scene.py): {s!r}')
    for en, de, times in PIECES:
        if script.count(en) != times:
            wrong.append(f'{where} (scene): expected {times}, found {script.count(en)}: {en[:90]!r}')
        script = script.replace(en, de)
    used = set()

    def one(m):
        en = m.group(1)
        if en in WORDS:
            used.add(en)
            return "'" + WORDS[en] + "'"
        return m.group(0)
    script = LITERAL.sub(one, script)
    for en, de in WORDS.items():
        if "'" in de:
            wrong.append(f"{where} (scene): the German of {en!r} has a ' in it")
        if en not in used:
            wrong.append(f'{where} (scene): no longer in the page: {en!r}')
    if wrong:
        raise Changed('\n  '.join(wrong))
    return head + script
