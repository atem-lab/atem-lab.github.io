#!/usr/bin/env python3
"""Writes the German pages (/de/, /de/north-star/) from the English ones.

The English pages are the source: layout, styles and scripts are theirs. This file holds only the German words, each
next to the English it replaces. Run it after any change to index.html or north-star/index.html (scripts/kit.sh needs
no rerun: it rewrites the German pages' kit paths itself):

    python3 scripts/de.py

A pair whose English is no longer in the page stops the run and names it, so a changed English sentence can never
leave an old German one behind. The scene North Star's page draws (cards, lists, the agent's answer) stays English:
it shows the app, and the app is English.
"""
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://atem-lab.com'

# (English, German, how many times the English stands in the page)
HOME = [
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>ATEM · North Star and Orrery</title>', '<title>ATEM · North Star und Orrery</title>', 1),
    ('content="ATEM: North Star, one workspace for your idea, and Orrery, the context layer for AI."',
     'content="ATEM: North Star, ein Arbeitsbereich für deine Idee, und Orrery, die Kontextschicht für KI."', 1),
    ('content="North Star, and Orrery, the context layer for AI."',
     'content="North Star, und Orrery, die Kontextschicht für KI."', 1),
    ('<link rel="canonical" href="https://atem-lab.com/">', '<link rel="canonical" href="https://atem-lab.com/de/">', 1),
    ('<meta property="og:url" content="https://atem-lab.com/">', '<meta property="og:url" content="https://atem-lab.com/de/">', 1),
    ('<meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="de_DE">',
     '<meta property="og:locale" content="de_DE"><meta property="og:locale:alternate" content="en_US">', 1),
    ('"inLanguage": "en"', '"inLanguage": "de"', 1),
    ('"description": "North Star, one workspace for your idea, and Orrery, the context layer for AI."',
     '"description": "North Star, ein Arbeitsbereich für deine Idee, und Orrery, die Kontextschicht für KI."', 1),
    ('"@id": "https://atem-lab.com/#site", "url": "https://atem-lab.com/"',
     '"@id": "https://atem-lab.com/de/#site", "url": "https://atem-lab.com/de/"', 1),
    ('<nav class="legal" aria-label="Legal">', '<nav class="legal" aria-label="Rechtliches">', 1),
    ('<a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a>',
     '<a href="/privacy">Datenschutz</a><a href="/terms">Bedingungen</a><a href="/contact">Kontakt</a>', 1),
    ('<a href="/de/" hreflang="de" lang="de" aria-label="Deutsch">DE</a>',
     '<a href="/" hreflang="en" lang="en" aria-label="English">EN</a>', 1),
    ('<p class="label">Our products</p>', '<p class="label">Unsere Produkte</p>', 1),
    ('<a class="head" href="/north-star/">', '<a class="head" href="/de/north-star/">', 1),
    ('<p>One workspace for your idea: its canvas, tasks and conversations, and an agent that knows all of it.</p>',
     '<p>Ein Arbeitsbereich für deine Idee: Canvas, Aufgaben und Gespräche, und ein Agent, der alles davon kennt.</p>', 1),
    ('</span>coming soon</span>', '</span>demnächst</span>', 1),
    ('<p>The context layer for AI.</p>', '<p>Die Kontextschicht für KI.</p>', 1),
    ('placeholder="you@example.com" autocomplete="email" aria-label="Your email"',
     'placeholder="du@beispiel.de" autocomplete="email" aria-label="Deine E-Mail-Adresse"', 1),
    ('>join the waitlist</button>', '>auf die warteliste</button>', 1),
    ('Only to tell you when Orrery is ready. We send a link to confirm. <a href="/privacy">Privacy</a>',
     'Nur, um dir zu sagen, wenn Orrery fertig ist. Wir schicken dir einen Link zum Bestätigen. <a href="/privacy">Datenschutz</a>', 1),
    ('''say("That doesn't look like an email.", 'error')''',
     '''say('Das sieht nicht nach einer E-Mail-Adresse aus.', 'error')''', 1),
    ("say('Sending…')", "say('Wird gesendet…')", 1),
    ("const LANG = 'en';", "const LANG = 'de';", 1),
    ("'Something went wrong. Try again.'", "'Etwas ist schiefgelaufen. Versuch es noch einmal.'", 1),
    ('say("Check your inbox and confirm: we sent you a link.", \'ok\')',
     "say('Schau in dein Postfach und bestätige: Wir haben dir einen Link geschickt.', 'ok')", 1),
    ('"Couldn\'t reach us. Try again."', "'Wir waren nicht erreichbar. Versuch es noch einmal.'", 1),
]

NORTH_STAR = [
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>North Star: one workspace for your idea · ATEM</title>',
     '<title>North Star: ein Arbeitsbereich für deine Idee · ATEM</title>', 1),
    ('<meta name="description" content="One workspace for your idea: its canvas, tasks and conversations, and an agent that knows all of it.">',
     '<meta name="description" content="Ein Arbeitsbereich für deine Idee: Canvas, Aufgaben und Gespräche, und ein Agent, der alles davon kennt.">', 1),
    ('<meta property="og:description" content="One workspace for your idea, and an agent that knows all of it.">',
     '<meta property="og:description" content="Ein Arbeitsbereich für deine Idee, und ein Agent, der alles davon kennt.">', 1),
    ('<link rel="canonical" href="https://atem-lab.com/north-star/">', '<link rel="canonical" href="https://atem-lab.com/de/north-star/">', 1),
    ('<meta property="og:url" content="https://atem-lab.com/north-star/">', '<meta property="og:url" content="https://atem-lab.com/de/north-star/">', 1),
    ('<meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="de_DE">',
     '<meta property="og:locale" content="de_DE"><meta property="og:locale:alternate" content="en_US">', 1),
    ('"url": "https://atem-lab.com/north-star/"', '"url": "https://atem-lab.com/de/north-star/"', 1),
    ('"description": "One workspace for your idea: its canvas, tasks and conversations, and an agent that knows all of it."',
     '"description": "Ein Arbeitsbereich für deine Idee: Canvas, Aufgaben und Gespräche, und ein Agent, der alles davon kennt."', 1),
    ('</span>scroll</div>', '</span>scrollen</div>', 1),
    ('<a class="name" data-of="ns" href="/" aria-label="ATEM, home">', '<a class="name" data-of="ns" href="/de/" aria-label="ATEM, Startseite">', 1),
    # Added to the page's own style. German headings are longer: they are written to take as many lines as the English
    # ones (check after changing one), and "Dein Agent schon." gets a wider line to stay on one. The app is English:
    # the German page says so under its last button.
    ('</style></head>', '.cap .c{max-width:min(67vw,980px)}.end .cta{display:flex;flex-direction:column;align-items:flex-end;gap:12px}.end .lang{font:400 12px/1.4 var(--mono);color:#8a8a8a}@media(max-width:820px){.end .cta{align-items:flex-start}}</style></head>', 1),
    ('<a class="button" href="https://north-star.atem-lab.com/">Open North Star</a></div><footer>',
     '<span class="cta"><a class="button" href="https://north-star.atem-lab.com/">North Star öffnen</a><small class="lang">Die App ist derzeit auf Englisch.</small></span></div><footer>', 1),
    ('>Open North Star</a>', '>North Star öffnen</a>', 2),
    ('<p>One workspace for your idea: its canvas, tasks and conversations, and an agent that knows all of it.</p>',
     '<p>Ein Arbeitsbereich für deine Idee: Canvas, Aufgaben und Gespräche, und ein Agent, der alles davon kennt.</p>', 1),
    ('<h2>Somebody has a problem</h2><p>That is where an idea starts, not with the idea. Put the person and what bothers them on a card each, in one plain sentence.</p>',
     '<h2>Jemand hat ein Problem</h2><p>Dort beginnt eine Idee, nicht bei der Idee selbst. Schreib die Person und das, was sie stört, auf je eine Karte, in einem einfachen Satz.</p>', 1),
    ('<h2>But is it true?</h2><p>Everything starts as a guess. Interviews, numbers and things you saw count for it or against it, until you know.</p>',
     '<h2>Aber stimmt das?</h2><p>Alles beginnt als Vermutung. Interviews, Zahlen und Beobachtungen sprechen dafür oder dagegen, bis du es weißt.</p>', 1),
    ('<h2>Then comes your answer</h2><p>This idea solves that problem, for them. The links hold the why, so it doesn’t live only in your head.</p>',
     '<h2>Dann deine Antwort</h2><p>Diese Idee löst dieses Problem, für diese Menschen. Die Verbindungen halten das Warum fest, damit es nicht nur in deinem Kopf lebt.</p>', 1),
    ('<h2>Together, they add up</h2><p>A problem breaks into smaller ones, features ship as a package, and every piece stays tied to why it’s there.</p>',
     '<h2>Zusammen geht es auf</h2><p>Ein Problem zerfällt in kleinere, Features gehen als Paket raus, und jedes Teil bleibt mit seinem Grund verbunden.</p>', 1),
    ('<h2>Same thinking, as a list</h2><p>The very same cards, now rows. Sort them, filter them, add a column for anything you track. Nothing is copied.</p>',
     '<h2>Dasselbe, als Liste</h2><p>Genau dieselben Karten, jetzt als Zeilen. Sortiere sie, filtere sie, füge eine Spalte für alles hinzu, was du verfolgst. Nichts wird kopiert.</p>', 1),
    ('<h2>Find what nobody does</h2><p>Set your features against your rivals’, cell by cell, with how sure you are. The row nobody fills is yours.</p>',
     '<h2>Finde, was niemand macht</h2><p>Stell deine Features denen deiner Konkurrenz gegenüber, Zelle für Zelle, und wie sicher du dir bist. Die Zeile, die niemand füllt, gehört dir.</p>', 1),
    ('<h2>So you know what’s first</h2><p>Impact, effort, and how much of it you have checked. North Star suggests an order. You decide.</p>',
     '<h2>Was kommt zuerst?</h2><p>Wirkung, Aufwand und wie viel davon du geprüft hast. North Star schlägt eine Reihenfolge vor. Du entscheidest.</p>', 1),
    ('<h2>And who does it by Friday</h2><p>Tasks with a name and a day, a timeline, a conversation on any card. The work sits where the thinking is.</p>',
     '<h2>Und wer es bis Freitag macht</h2><p>Aufgaben mit Namen und Termin, eine Zeitleiste, ein Gespräch an jeder Karte. Die Arbeit liegt dort, wo gedacht wird.</p>', 1),
    ('<h2>The whole idea, on one canvas</h2><p>Every line of thought, every list and plan, side by side with your team in it. Zoom in to think, zoom out to see.</p>',
     '<h2>Die ganze Idee, auf einem Canvas</h2><p>Jeder Gedankengang, jede Liste und jeder Plan, nebeneinander, dein Team mittendrin. Zoom rein zum Denken, zoom raus für den Überblick.</p>', 1),
    ('<h2>Look closer: it’s one card</h2><p>On the plane, in the list, the matrix, the order, the tasks and the days. Not six copies. Change it once and it has changed everywhere.</p>',
     '<h2>Schau hin: eine Karte</h2><p>Auf der Fläche, in der Liste, der Matrix, der Reihenfolge, den Aufgaben und den Tagen. Nicht sechs Kopien. Ändere sie einmal, und sie ist überall geändert.</p>', 1),
    ('<h2>With everything behind it</h2><p>On top, one line. Underneath, the interviews, documents, arguments and tasks it rests on. Nobody reads all of that every time.</p>',
     '<h2>Mit allem, was dahintersteckt</h2><p>Oben eine Zeile. Darunter die Interviews, Dokumente, Argumente und Aufgaben, auf denen sie ruht. Niemand liest das jedes Mal alles.</p>', 1),
    ('<h2>Your agent does.</h2><p>Every card, link, document and conversation, down to the bottom. It sees what you don’t have on screen.</p>',
     '<h2>Dein Agent schon.</h2><p>Jede Karte, jede Verbindung, jedes Dokument und Gespräch, bis ganz nach unten. Er sieht, was du nicht auf dem Bildschirm hast.</p>', 1),
    ('<h2>Ask it what matters</h2>', '<h2>Frag ihn, was zählt</h2>', 1),
    ('<h2>Bring an idea.</h2>', '<h2>Bring eine Idee mit.</h2>', 1),
    ('<a class="brand" href="/">atem</a>', '<a class="brand" href="/de/">atem</a>', 1),
    ('<a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a>',
     '<a href="/privacy">Datenschutz</a><a href="/terms">Bedingungen</a><a href="/contact">Kontakt</a>', 1),
    ('<a href="/de/north-star/" hreflang="de" lang="de">Deutsch</a>',
     '<a href="/north-star/" hreflang="en" lang="en">English</a>', 1),
]

PAGES = [('index.html', 'de/index.html', HOME), ('north-star/index.html', 'de/north-star/index.html', NORTH_STAR)]


def main():
    wrong = []
    out = []
    for src, dst, pairs in PAGES:
        text = (ROOT / src).read_text(encoding='utf-8')
        for en, de, times in pairs:
            found = text.count(en)
            if found != times:
                wrong.append(f'{src}: expected {times}, found {found}: {en[:90]}')
            text = text.replace(en, de)
        out.append((dst, text))
    if wrong:
        print('de.py: the English pages no longer match; nothing written\n  ' + '\n  '.join(wrong), file=sys.stderr)
        return 1
    for dst, text in out:
        path = ROOT / dst
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding='utf-8')
        print(f'wrote {dst}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
