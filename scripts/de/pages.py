"""The German of the pages' own words, as pairs (see scripts/de.py): an English piece, its German, and how many times
the English stands in the page. Links keep their English paths: de.py points them at /de/. The reader is "du".
"""

# The two languages, in every page's head (the same in English and German pages; de.py refuses a page without it).
# Someone coming from outside whose browser is set to German, or who chose German here before, gets the German page;
# a language chosen with the switch at the top is kept in this browser (localStorage "lang") and decides from then
# on; moving inside the site never redirects, so the switch always takes you where it says. It stands in the page,
# not in a file of its own, so a German visitor is sent on before anything else is asked for.
LANG_JS = "<script>(function(){try{var w=localStorage.getItem('lang')||(/^de/i.test(navigator.language||'')?'de':'en'),r=document.referrer,i=r&&new URL(r).origin===location.origin;if(!/^\\/de(\\/|$)/.test(location.pathname)&&w==='de'&&!i)location.replace('/de'+location.pathname+location.search+location.hash)}catch(e){}document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.lang a');if(a)try{localStorage.setItem('lang',a.lang)}catch(e){}})})()</script>"

# The links at the top of every page.
NAV = [
    ('>Privacy</a><a href="/terms"', '>Datenschutz</a><a href="/terms"', 1),
    ('>Terms</a><a href="/contact"', '>Bedingungen</a><a href="/contact"', 1),
    ('>Contact</a><span class="lang"', '>Kontakt</a><span class="lang"', 1),
]
CHROME = NAV
# The legal pages' frame (legal.css): the name, the links, the way back.
FRAME = NAV + [
    ('aria-label="ATEM, home"', 'aria-label="ATEM, Startseite"', 1),
    ('<nav aria-label="Legal">', '<nav aria-label="Rechtliches">', 1),
    ('← back', '← zurück', 1),
]
SORRY = [
    ("'Something went wrong. Try again.'", "'Etwas ist schiefgelaufen. Versuch es noch einmal.'", 1),
    ('"Couldn\'t reach us. Try again."', "'Wir waren nicht erreichbar. Versuch es noch einmal.'", 1),
]

# (English, German, how many times the English stands in the page)
HOME = CHROME + [
    ('<nav class="legal" aria-label="Legal">', '<nav class="legal" aria-label="Rechtliches">', 1),
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>ATEM · North Star and Orrery</title>', '<title>ATEM · North Star und Orrery</title>', 1),
    ('<meta name="description" content="ATEM is a software lab. North Star is one workspace to work out and validate a startup idea, with an agent that knows all of it. Orrery, the context layer for AI, is coming soon.">',
     '<meta name="description" content="ATEM ist ein Software-Lab. North Star ist ein Arbeitsbereich, um eine Geschäftsidee auszuarbeiten und zu validieren, mit einem Agenten, der alles davon kennt. Orrery, die Kontextschicht für KI, kommt demnächst.">', 1),
    ('content="ATEM · North Star and Orrery"', 'content="ATEM · North Star und Orrery"', 1),
    ('content="atem, with a block cursor; North Star and Orrery"', 'content="atem, mit einem Blockcursor; North Star und Orrery"', 1),
    ('content="North Star, one workspace to validate a startup idea, and Orrery, the context layer for AI."',
     'content="North Star, ein Arbeitsbereich, um eine Geschäftsidee zu validieren, und Orrery, die Kontextschicht für KI."', 1),
    ('<link rel="canonical" href="https://atem-lab.com/">', '<link rel="canonical" href="https://atem-lab.com/de/">', 1),
    ('<meta property="og:url" content="https://atem-lab.com/">', '<meta property="og:url" content="https://atem-lab.com/de/">', 1),
    ('<meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="de_DE">',
     '<meta property="og:locale" content="de_DE"><meta property="og:locale:alternate" content="en_US">', 1),
    ('"inLanguage": "en"', '"inLanguage": "de"', 1),
    ('"description": "ATEM is a software lab. North Star is one workspace to work out and validate a startup idea, with an agent that knows all of it. Orrery, the context layer for AI, is coming soon."',
     '"description": "ATEM ist ein Software-Lab. North Star ist ein Arbeitsbereich, um eine Geschäftsidee auszuarbeiten und zu validieren, mit einem Agenten, der alles davon kennt. Orrery, die Kontextschicht für KI, kommt demnächst."', 1),
    ('"@id": "https://atem-lab.com/#site", "url": "https://atem-lab.com/"',
     '"@id": "https://atem-lab.com/de/#site", "url": "https://atem-lab.com/de/"', 1),
    ('<p class="label">Our products</p>', '<p class="label">Unsere Produkte</p>', 1),
    ('<p>One workspace for your idea: its canvas, tasks and conversations, and an agent that knows all of it.</p>',
     '<p>Ein Arbeitsbereich für deine Idee: Canvas, Aufgaben und Gespräche, und ein Agent, der alles davon kennt.</p>', 1),
    ('</span>coming soon</span> ', '</span>demnächst</span> ', 1),
    ('<p>The context layer for AI.</p>', '<p>Die Kontextschicht für KI.</p>', 1),
    ('placeholder="you@example.com" autocomplete="email" aria-label="Your email"',
     'placeholder="du@beispiel.de" autocomplete="email" aria-label="Deine E-Mail-Adresse"', 1),
    ('>join the waitlist</button>', '>auf die warteliste</button>', 1),
    ('Only to tell you when Orrery is ready. We send a link to confirm. <a href="/privacy">Privacy</a>',
     'Nur, um dir zu sagen, wenn Orrery fertig ist. Wir schicken dir einen Link zum Bestätigen. <a href="/privacy">Datenschutz</a>', 1),
    ('''say("That doesn't look like an email.", 'error')''',
     '''say('Das sieht nicht nach einer E-Mail-Adresse aus.', 'error')''', 1),
    ("say('Sending…')", "say('Wird gesendet…')", 1),
    ("'Something went wrong. Try again.'", "'Etwas ist schiefgelaufen. Versuch es noch einmal.'", 1),
    ('say("Check your inbox and confirm: we sent you a link.", \'ok\')',
     "say('Schau in dein Postfach und bestätige: Wir haben dir einen Link geschickt.', 'ok')", 1),
    ('"Couldn\'t reach us. Try again."', "'Wir waren nicht erreichbar. Versuch es noch einmal.'", 1),
]

NORTH_STAR = [
    ('aria-label="ATEM, home"', 'aria-label="ATEM, Startseite"', 1),
    ('<a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a>',
     '<a href="/privacy">Datenschutz</a><a href="/terms">Bedingungen</a><a href="/contact">Kontakt</a>', 1),
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>North Star: validate your startup idea in one workspace · ATEM</title>',
     '<title>North Star: deine Geschäftsidee validieren, an einem Ort · ATEM</title>', 1),
    ('content="North Star: validate your startup idea in one workspace"', 'content="North Star: deine Geschäftsidee validieren, an einem Ort"', 1),
    ('content="atem / North Star, with a block cursor"', 'content="atem / North Star, mit einem Blockcursor"', 1),
    ('<meta name="description" content="A workspace for validating a startup idea: customers, problems, features and competitors on one canvas, with tasks, conversations and an agent that knows all of it.">',
     '<meta name="description" content="Ein Arbeitsbereich, um eine Geschäftsidee zu validieren: Kunden, Probleme, Features und Wettbewerber auf einem Canvas, mit Aufgaben, Gesprächen und einem Agenten, der alles davon kennt.">', 1),
    ('<meta property="og:description" content="One workspace to validate your startup idea, and an agent that knows all of it.">',
     '<meta property="og:description" content="Ein Arbeitsbereich, um deine Geschäftsidee zu validieren, und ein Agent, der alles davon kennt.">', 1),
    ('<link rel="canonical" href="https://atem-lab.com/north-star/">', '<link rel="canonical" href="https://atem-lab.com/de/north-star/">', 1),
    ('<meta property="og:url" content="https://atem-lab.com/north-star/">', '<meta property="og:url" content="https://atem-lab.com/de/north-star/">', 1),
    ('<meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="de_DE">',
     '<meta property="og:locale" content="de_DE"><meta property="og:locale:alternate" content="en_US">', 1),
    ('"url": "https://atem-lab.com/north-star/"', '"url": "https://atem-lab.com/de/north-star/"', 1),
    ('"description": "A workspace for validating a startup idea: customers, problems, features and competitors on one canvas, with tasks, conversations and an agent that knows all of it."',
     '"description": "Ein Arbeitsbereich, um eine Geschäftsidee zu validieren: Kunden, Probleme, Features und Wettbewerber auf einem Canvas, mit Aufgaben, Gesprächen und einem Agenten, der alles davon kennt."', 1),
    ('</span>scroll</div>', '</span>scrollen</div>', 1),
    ('</style></head>', '.cap .c{max-width:min(67vw,980px)}.mast .button .sm{display:none}@media(max-width:520px){.mast .button .lg{display:none}.mast .button .sm{display:inline}}</style></head>', 1),
    # At the top, on a phone, the name stands right beside the button and "North Star öffnen" does not fit: there it says "Öffnen".
    ('>Open North Star</a><span class="lang"', '><span class="lg">North Star öffnen</span><span class="sm">Öffnen</span></a><span class="lang"', 1),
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
    ('<a href="/de/north-star/" hreflang="de" lang="de">Deutsch</a>',
     '<a href="/north-star/" hreflang="en" lang="en">English</a>', 1),
]

PRIVACY = FRAME + [
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>Privacy · ATEM</title>', '<title>Datenschutz · ATEM</title>', 1),
]

TERMS = FRAME + [
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>Terms · ATEM</title>', '<title>Nutzungsbedingungen · ATEM</title>', 1),
]

# Already German: only its frame changes.
IMPRESSUM = FRAME

CONTACT = FRAME + SORRY + [
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>Contact · ATEM</title>', '<title>Kontakt · ATEM</title>', 1),
    ('<h1>Write<br>to us</h1>', '<h1>Schreib<br>uns</h1>', 1),
    ('Questions, your data, or illegal content in North Star. We answer by email, in English or German: ',
     'Fragen, deine Daten oder rechtswidrige Inhalte in North Star. Wir antworten per E-Mail, auf Deutsch oder Englisch: ', 1),
    ('The form needs JavaScript: write to the address above instead.', 'Das Formular braucht JavaScript: Schreib stattdessen an die Adresse oben.', 1),
    ('aria-label="What is it about?"', 'aria-label="Worum geht es?"', 1),
    ('<span>question</span>', '<span>frage</span>', 1),
    ('<span>privacy</span>', '<span>datenschutz</span>', 1),
    ('<span>report</span>', '<span>meldung</span>', 1),
    ('aria-label="Your message" placeholder="What’s on your mind?"', 'aria-label="Deine Nachricht" placeholder="Was beschäftigt dich?"', 1),
    ('aria-label="Where the content is" placeholder="Where is it? Its address or workspace"',
     'aria-label="Wo der Inhalt ist" placeholder="Wo ist es? Adresse oder Workspace"', 1),
    ('aria-label="Your name"', 'aria-label="Dein Name"', 1),
    ('aria-label="Your email" placeholder="Email"', 'aria-label="Deine E-Mail-Adresse" placeholder="E-Mail"', 1),
    (' I believe in good faith that this report is accurate and complete.',
     ' Ich bin in gutem Glauben überzeugt, dass diese Meldung richtig und vollständig ist.', 1),
    ('Only used to answer you. <a href="/privacy">Privacy</a>', 'Nur, um dir zu antworten. <a href="/privacy">Datenschutz</a>', 1),
    ('<button>Send</button>', '<button>Senden</button>', 1),
    ("{ question: 'What’s on your mind?', privacy: 'What should we show, correct or delete?', report: 'What is it, and why is it illegal?' }",
     "{ question: 'Was beschäftigt dich?', privacy: 'Was sollen wir zeigen, berichtigen oder löschen?', report: 'Was ist es, und warum ist es rechtswidrig?' }", 1),
    ("'Sending…'", "'Wird gesendet…'", 1),
    ("'Received. We look at it and write to you with the decision.'", "'Eingegangen. Wir sehen es uns an und schreiben dir die Entscheidung.'", 1),
    ("'Sent. We answer by email.'", "'Gesendet. Wir antworten per E-Mail.'", 1),
]

CONFIRM = FRAME + SORRY + [
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>Confirm · ATEM</title>', '<title>Bestätigen · ATEM</title>', 1),
    ('<h1>Confirm your place</h1>', '<h1>Platz bestätigen</h1>', 1),
    ('Press the button to join the Orrery waitlist. I then write to you once, when Orrery is ready. You can leave the list at any time with the <a href="/contact?topic=privacy">contact form</a>.',
     'Drück auf die Schaltfläche, um auf die Orrery-Warteliste zu kommen. Ich schreibe dir dann einmal, wenn Orrery fertig ist. Du kannst die Liste jederzeit über das <a href="/contact?topic=privacy">Kontaktformular</a> verlassen.', 1),
    ('Confirming needs JavaScript: turn it on and open the link in the email again.',
     'Zum Bestätigen braucht es JavaScript: Schalte es ein und öffne den Link aus der E-Mail noch einmal.', 1),
    ('>Join the waitlist</button>', '>Auf die Warteliste</button>', 1),
    ('<a href="/privacy">Privacy</a></p></form>', '<a href="/privacy">Datenschutz</a></p></form>', 1),
    ("'Confirming…'", "'Wird bestätigt…'", 1),
    ('"You\'re on the list."', "'Du stehst auf der Liste.'", 1),
]

PAGES = [
    ('index.html', 'de/index.html', HOME),
    ('north-star/index.html', 'de/north-star/index.html', NORTH_STAR),
    ('privacy.html', 'de/privacy.html', PRIVACY),
    ('terms.html', 'de/terms.html', TERMS),
    ('impressum.html', 'de/impressum.html', IMPRESSUM),
    ('contact.html', 'de/contact.html', CONTACT),
    ('confirm.html', 'de/confirm.html', CONFIRM),
]
