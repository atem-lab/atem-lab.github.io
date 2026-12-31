"""The German of the pages' own words, as pairs (see scripts/de.py): an English piece, its German, and how many times
the English stands in the page. Links keep their English paths: de.py points them at /de/. The reader is "du".
"""

# The two languages, in every page's head (the same in English and German pages; de.py refuses a page without it).
# Someone coming from outside whose browser is set to German, or who chose German here before, gets the German page;
# a language chosen with the switch (the home page's bar, the legal pages' foot) is kept in this browser (localStorage "lang") and decides from then
# on; moving inside the site never redirects, so the switch always takes you where it says. It stands in the page,
# not in a file of its own, so a German visitor is sent on before anything else is asked for.
# Which language a visitor wants when nothing else says: one chosen with the switch, else the browser's. 404.html
# decides the same with these very words (de.py and scripts/check.py stop a 404.html that doesn't have them).
LANG_PICK = "localStorage.getItem('lang')||(/^de/i.test(navigator.language||'')?'de':'en')"
LANG_JS = "<script>(function(){try{var w=" + LANG_PICK + ",r=document.referrer,i=r&&new URL(r).origin===location.origin;if(!/^\\/de(\\/|$)/.test(location.pathname)&&w==='de'&&!i)location.replace('/de'+location.pathname+location.search+location.hash)}catch(e){}document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.lang a');if(a)try{localStorage.setItem('lang',a.lang)}catch(e){}})})()</script>"

# The picture that counts a page's opening (README, "Counting") says the language it was opened in.
COUNTED = [('&amp;lang=en" alt=""', '&amp;lang=de" alt=""', 1)]

# The legal pages' frame (legal.css): the name with a way back to the home page at the top, the legal links at the foot.
FRAME = [
    ('aria-label="ATEM, back to the home page"', 'aria-label="ATEM, zurück zur Startseite"', 1),
    ('<nav aria-label="Legal">', '<nav aria-label="Rechtliches">', 1),
    ('>Privacy</a><a href="/terms"', '>Datenschutz</a><a href="/terms"', 1),
    ('>Terms</a></nav>', '>Bedingungen</a></nav>', 1),
]
SORRY = [
    ("'Something went wrong. Try again.'", "'Etwas ist schiefgelaufen. Versuch es noch einmal.'", 1),
    ('"Couldn\'t reach us. Try again."', "'Wir waren nicht erreichbar. Versuch es noch einmal.'", 1),
]

# (English, German, how many times the English stands in the page)
# The home page: one locked page per screen (hero, why, North Star, Orrery, team, talk to us); the words of its
# demos stand in its script too. The topic names sent with a message stay English: they are for us.
HOME = COUNTED + [
    ('<span>Scroll</span><i></i>', '<span>Scrollen</span><i></i>', 1),
    ('<html lang="en">', '<html lang="de">', 1),
    # The title and the description, also in the structured data (WebPage's name, WebSite's description).
    ('ATEM · Software lab for AI context: North Star and Orrery', 'ATEM · Software-Lab für KI-Kontext: North Star und Orrery', 3),
    ('ATEM is a software lab in Munich building tools that give AI the context it needs at work. North Star: one workspace for your idea, with an AI agent. Orrery: the context layer for AI, coming soon.',
     'ATEM ist ein Software-Lab in München: Werkzeuge, die KI den Kontext für die Arbeit geben. North Star: ein Arbeitsbereich für deine Idee, mit KI-Agent. Orrery: die Kontextschicht für KI, kommt bald.', 2),
    ('content="atem, with a block cursor; North Star and Orrery"', 'content="atem, mit einem Blockcursor; North Star und Orrery"', 1),
    ('content="North Star, one workspace for your idea with an AI agent that knows all of it, and Orrery, the context layer for AI. From ATEM, a software lab in Munich."',
     'content="North Star, ein Arbeitsbereich für deine Idee mit einem KI-Agenten, der alles davon kennt, und Orrery, die Kontextschicht für KI. Von ATEM, einem Software-Lab in München."', 1),
    ('<link rel="canonical" href="https://atem-lab.com/">', '<link rel="canonical" href="https://atem-lab.com/de/">', 1),
    ('<meta property="og:url" content="https://atem-lab.com/">', '<meta property="og:url" content="https://atem-lab.com/de/">', 1),
    ('<meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="de_DE">',
     '<meta property="og:locale" content="de_DE"><meta property="og:locale:alternate" content="en_US">', 1),
    # The structured data: the company, its founders and products are the same things in both languages (same @id);
    # the German site and page are their own.
    ('"inLanguage": "en"', '"inLanguage": "de"', 2),
    ('"@id": "https://atem-lab.com/#site", "url": "https://atem-lab.com/"',
     '"@id": "https://atem-lab.com/de/#site", "url": "https://atem-lab.com/de/"', 1),
    ('"@id": "https://atem-lab.com/#page", "url": "https://atem-lab.com/"',
     '"@id": "https://atem-lab.com/de/#page", "url": "https://atem-lab.com/de/"', 1),
    ('"isPartOf": { "@id": "https://atem-lab.com/#site" }', '"isPartOf": { "@id": "https://atem-lab.com/de/#site" }', 1),
    ('"description": "ATEM is a software lab in Munich. It builds tools that give AI the context it needs to be useful at work: North Star and Orrery."',
     '"description": "ATEM ist ein Software-Lab in München. Es baut Werkzeuge, die KI den Kontext geben, den sie braucht, um bei der Arbeit nützlich zu sein: North Star und Orrery."', 1),
    ('"slogan": "AI is smart enough. What it lacks is context."', '"slogan": "KI ist klug genug. Ihr fehlt Kontext."', 1),
    ('"knowsAbout": ["Artificial intelligence", "Context for AI", "AI agents", "Enterprise knowledge", "Product discovery", "Idea validation"]',
     '"knowsAbout": ["Künstliche Intelligenz", "Kontext für KI", "KI-Agenten", "Unternehmenswissen", "Product Discovery", "Ideenvalidierung"]', 1),
    ('"availableLanguage": ["English", "German"]', '"availableLanguage": ["Deutsch", "Englisch"]', 1),
    ('"url": "https://atem-lab.com/#talk"', '"url": "https://atem-lab.com/de/#talk"', 1),
    ('"jobTitle": "Co-founder", "worksFor": { "@id": "https://atem-lab.com/#org" }, "image": "https://atem-lab.com/team/atahan.webp"',
     '"jobTitle": "Mitgründer", "worksFor": { "@id": "https://atem-lab.com/#org" }, "image": "https://atem-lab.com/team/atahan.webp"', 1),
    ('"jobTitle": "Co-founder", "worksFor": { "@id": "https://atem-lab.com/#org" }, "image": "https://atem-lab.com/team/melike.webp"',
     '"jobTitle": "Mitgründerin", "worksFor": { "@id": "https://atem-lab.com/#org" }, "image": "https://atem-lab.com/team/melike.webp"', 1),
    ('"name": "Technical University of Munich"', '"name": "Technische Universität München"', 2),
    ('"url": "https://atem-lab.com/north-star/", "applicationCategory"', '"url": "https://atem-lab.com/de/north-star/", "applicationCategory"', 1),
    ('"description": "One workspace for your idea: its canvas, tasks and conversations, and an AI agent that knows all of it."',
     '"description": "Ein Arbeitsbereich für deine Idee: Canvas, Aufgaben und Gespräche, und ein KI-Agent, der alles davon kennt."', 1),
    ('"url": "https://atem-lab.com/#orrery"', '"url": "https://atem-lab.com/de/#orrery"', 1),
    ('"description": "Orrery is the context layer for AI: it gives your company\'s AI knowledge of your company, your people and how your processes really run. Coming soon; join the waitlist."',
     '"description": "Orrery ist die Kontextschicht für KI: Sie gibt der KI deiner Firma Wissen über deine Firma, deine Leute und wie eure Prozesse wirklich laufen. Kommt bald; trag dich in die Warteliste ein."', 1),
    ('aria-label="ATEM, home"', 'aria-label="ATEM, Startseite"', 1),
    ('href="#why">Why</a>', 'href="#why">Warum</a>', 2),  # the bar and the phone's menu
    ('href="#who">Team</a>', 'href="#who">Team</a>', 2),
    ('class="pn" href="#talk">Talk to us</a>', 'class="pn" href="#talk">Sprich mit uns</a>', 1),
    # the phone's bar and its menu (home.js says the sections by the menu's own links)
    ('aria-label="Menu" data-at="Menu. You are at:"', 'aria-label="Menü" data-at="Menü. Du bist bei:"', 1),
    ('id="menu" aria-label="Menu"', 'id="menu" aria-label="Menü"', 1),
    ('aria-label="Sections"', 'aria-label="Abschnitte"', 1),
    ('Orrery <small>Soon</small>', 'Orrery <small>Bald</small>', 1),
    ('</a><a href="#talk">Talk to us</a></nav>', '</a><a href="#talk">Sprich mit uns</a></nav>', 1),
    ('>How North Star works</a><a href="https://north-star.atem-lab.com/">Open North Star</a>', '>So funktioniert North Star</a><a href="https://north-star.atem-lab.com/">North Star öffnen</a>', 1),
    ('>Privacy</a><a href="/terms">Terms</a><a href="#choices" id="choices" role="button">Privacy choices</a>', '>Datenschutz</a><a href="/terms">Bedingungen</a><a href="#choices" id="choices" role="button">Privatsphäre</a>', 1),
    ('id="menu-close" autofocus>Close<svg', 'id="menu-close" autofocus>Schließen<svg', 1),
    ('<nav class="dots" aria-label="Pages">', '<nav class="dots" aria-label="Seiten">', 1),
    ('<nav aria-label="Pages">', '<nav aria-label="Seiten">', 1),
    ('<nav aria-label="Legal">', '<nav aria-label="Rechtliches">', 1),
    # 1. Hero.
    ('>a software lab</span></h1>', '>ein Software-Lab</span></h1>', 1),
    ('We’re an early-stage software lab. We build tools that give AI the context it needs to be useful at work. <a href="#talk">Tell us what you’re working on.</a>',
     'Wir sind ein junges Software-Lab. Wir bauen Werkzeuge, die KI den Kontext geben, den sie braucht, um bei der Arbeit nützlich zu sein. <a href="#talk">Erzähl uns, woran du arbeitest.</a>', 1),
    ('aria-label="Our products"', 'aria-label="Unsere Produkte"', 1),
    ('aria-label="North Star, for an idea"', 'aria-label="North Star, für eine Idee"', 1),
    ('aria-label="Orrery, for a company, soon"', 'aria-label="Orrery, für eine Firma, bald"', 1),
    ('<small>for an idea</small>', '<small>für eine Idee</small>', 1),
    ('<small>for a company, soon</small>', '<small>für eine Firma, bald</small>', 1),
    # 2. Why.
    ('>AI is smart enough.</h2>', '>KI ist klug genug.</h2>', 1),
    ('>What it lacks is <span class="sel">context</span>', '>Ihr fehlt <span class="sel">Kontext</span>', 1),
    ('<p>Most companies aren’t getting much out of AI yet. Not because the models aren’t intelligent: they are. Because they know nothing about <strong>you</strong>: your company, your people, your ideas, and how your work really gets done.</p>',
     '<p>Die meisten Firmen holen noch wenig aus KI heraus. Nicht, weil die Modelle nicht intelligent wären: Das sind sie. Sondern weil sie nichts über <strong>dich</strong> wissen: deine Firma, deine Leute, deine Ideen und wie deine Arbeit wirklich erledigt wird.</p>', 1),
    ('<p>That’s the problem we work on, one product at a time. North Star gives an idea an agent that knows all of it. Orrery will give a whole company’s AI the context it’s missing.</p>',
     '<p>An diesem Problem arbeiten wir, ein Produkt nach dem anderen. North Star gibt einer Idee einen Agenten, der alles davon kennt. Orrery wird der KI einer ganzen Firma den Kontext geben, der ihr fehlt.</p>', 1),
    # 3. North Star.
    ('<p class="say shade">One workspace for your idea: its canvas, tasks and conversations, and an AI agent that knows all of it.</p>',
     '<p class="say shade">Ein Arbeitsbereich für deine Idee: Canvas, Aufgaben und Gespräche, und ein KI-Agent, der alles davon kennt.</p>', 1),
    ('<span>See how it works</span><span>Open North Star</span>', '<span>So funktioniert’s</span><span>North Star öffnen</span>', 1),
    ('<span>Open North Star</span><span>Talk to us</span>', '<span>North Star öffnen</span><span>Sprich mit uns</span>', 1),
    ('data-topic="north-star">Or talk to us about your idea</a>', 'data-topic="north-star">Oder sprich mit uns über deine Idee</a>', 1),
    # its opening draws North Star's page's pieces, the German page's here (scripts/pieces.py)
    ("from '/north-star/pieces.js", "from '/de/north-star/pieces.js", 1),  # its ?v= is the German file's (stamp.py)
    # 4. Orrery.
    ('<span class="state">Soon</span>', '<span class="state">Bald</span>', 1),
    ('<p class="say shade">Your company’s AI is intelligent enough. What it lacks is context: your company, your people, how work really runs.</p>',
     '<p class="say shade">Die KI deiner Firma ist klug genug. Was ihr fehlt, ist Kontext: deine Firma, deine Leute, wie die Arbeit wirklich läuft.</p>', 1),
    ('<p class="h3">Is this your problem?</p>', '<p class="h3">Ist das dein Problem?</p>', 1),
    ('<p class="body">Tell us where AI falls short at your company. We read every answer, and we’ll talk it through with you.</p>',
     '<p class="body">Erzähl uns, wo KI in deiner Firma zu kurz kommt. Wir lesen jede Antwort und sprechen sie mit dir durch.</p>', 1),
    ('data-topic="orrery">Tell us where AI falls short<svg', 'data-topic="orrery">Sag uns, wo KI zu kurz kommt<svg', 1),
    ('<span class="yo-m">Your company’s AI</span>', '<span class="yo-m">Die KI deiner Firma</span>', 1),
    ('<span class="yo-c"><b>Context</b>', '<span class="yo-c"><b>Kontext</b>', 1),
    ('Can we give Müller GmbH 15% off their renewal?', 'Können wir der Müller GmbH 15 % Rabatt auf die Verlängerung geben?', 1),
    # the three sources the answer cites, and what the papers round the question are called
    ("[['Contract', 'Müller 2025', 'Capped at 10%'], ['Process', 'Pricing', 'CFO signs above 10%'], ['People', 'Müller account', 'Jana owns it']]",
     "[['Vertrag', 'Müller 2025', 'Höchstens 10 %'], ['Prozess', 'Preise', 'Darüber: der CFO'], ['Personen', 'Kunde Müller', 'Jana betreut ihn']]", 1),
    ("['Contract', 'Pricing', 'Email', 'Calendar', 'Invoice', 'Notes', 'Ticket', 'Roadmap', 'Offer', 'Handbook', 'Chat', 'Budget', 'Minutes', 'People']",
     "['Vertrag', 'Preise', 'E-Mail', 'Kalender', 'Rechnung', 'Notizen', 'Ticket', 'Roadmap', 'Angebot', 'Handbuch', 'Chat', 'Budget', 'Protokoll', 'Personen']", 1),
    # the answer, without context and with it
    ("const OFF = [['Renewal discounts usually depend on your margins and the relationship. Many companies offer 10 to 20%.']];",
     "const OFF = [['Rabatte bei Verlängerungen hängen meist von deinen Margen und der Kundenbeziehung ab. Viele Firmen geben 10 bis 20 %.']];", 1),
    ("const ON = [['Not without sign-off. '], ['Their contract caps discounts at 10%', 1], [', and '], ['anything above needs the CFO', 2], ['. '], ['Jana owns the account', 3], ['; ask her first.']];",
     "const ON = [['Nicht ohne Freigabe. '], ['Ihr Vertrag deckelt Rabatte bei 10 %', 1], [', und '], ['alles darüber entscheidet der CFO', 2], ['. '], ['Jana betreut den Kunden', 3], ['; frag sie zuerst.']];", 1),
    # 5. Team.
    ('>Team</h2>', '>Team</h2>', 1),
    ('<p class="lead">We’re early, and we like it that way. What we build next is shaped by the people who talk to us now: the problems they bring, the ideas they’re stuck on, the things that don’t work yet.</p>',
     '<p class="lead">Wir stehen am Anfang, und das ist uns recht. Was wir als Nächstes bauen, formen die Menschen, die jetzt mit uns sprechen: die Probleme, die sie mitbringen, die Ideen, bei denen sie feststecken, die Dinge, die noch nicht funktionieren.</p>', 1),
    ('class="go wgo" href="#talk">Talk to us<svg', 'class="go wgo" href="#talk">Sprich mit uns<svg', 1),
    ('<h3>Atahan Kılıç</h3><p class="role">Co-founder</p>', '<h3>Atahan Kılıç</h3><p class="role">Mitgründer</p>', 1),
    ('<h3>Melike Köse</h3><p class="role">Co-founder</p>', '<h3>Melike Köse</h3><p class="role">Mitgründerin</p>', 1),
    ('M.Sc. Informatics', 'M.Sc. Informatik', 1),
    ('<span class="k">Supported by</span>', '<span class="k">Unterstützt von</span>', 1),
    ('<span>Manage and More is UnternehmerTUM’s entrepreneurship programme in Munich</span>',
     '<span>Manage and More ist das Entrepreneurship-Programm von UnternehmerTUM in München</span>', 1),
    # 6. Talk to us.
    ('>Talk to us</h2>', '>Sprich mit uns</h2>', 1),
    ('<p class="say">An idea, a problem, a question. Or just hello.</p>', '<p class="say">Eine Idee, ein Problem, eine Frage. Oder einfach hallo.</p>', 1),
    ('<legend>About</legend>', '<legend>Worum geht’s</legend>', 1),
    ('<span>Something else</span>', '<span>Etwas anderes</span>', 1),
    ('<span>Your data</span>', '<span>Deine Daten</span>', 1),
    ('<span>Report content</span>', '<span>Inhalt melden</span>', 1),
    ('<span>Where is it?</span>', '<span>Wo ist der Inhalt?</span>', 1),
    ('placeholder="Its address, or the workspace and card"', 'placeholder="Seine Adresse, oder Workspace und Karte"', 1),
    (' I believe in good faith that this report is accurate and complete.', ' Ich bin in gutem Glauben überzeugt, dass diese Meldung richtig und vollständig ist.', 1),
    ('<span>Email</span>', '<span>E-Mail</span>', 1),
    ('<span>Message</span>', '<span>Nachricht</span>', 1),
    ('placeholder="What’s on your mind?"', 'placeholder="Was beschäftigt dich?"', 1),
    ('Also tell me when Orrery is ready', 'Sag mir auch, wenn Orrery fertig ist', 1),
    ('How did you hear about us? <', 'Wie hast du von uns erfahren? <', 1),
    ('<option value="">Optional</option><option value="friend">A friend or colleague</option><option value="linkedin">LinkedIn</option><option value="search">A search engine</option><option value="ai">An AI assistant</option><option value="event">An event</option><option value="other">Somewhere else</option>',
     '<option value="">Freiwillig</option><option value="friend">Freunde oder Kollegen</option><option value="linkedin">LinkedIn</option><option value="search">Eine Suchmaschine</option><option value="ai">Ein KI-Assistent</option><option value="event">Eine Veranstaltung</option><option value="other">Woanders</option>', 1),
    ('Only used to answer you. <a href="/privacy">Privacy</a>', 'Nur, um dir zu antworten. <a href="/privacy">Datenschutz</a>', 1),
    ('>Send message<svg', '>Nachricht senden<svg', 1),
    ('>Write another message</button>', '>Noch eine Nachricht schreiben</button>', 1),
    ('<span class="thanks">Thank you. We’ll write back soon.</span><span class="taken" hidden>Received. We’ll look into it and write to you with our decision.</span><small class="listed" hidden>Check your inbox too: a link there confirms your place on Orrery’s waitlist.</small><small class="unlisted" hidden>We couldn’t put you on Orrery’s waitlist just now. Write again with the box ticked, and we’ll try once more.</small>',
     '<span class="thanks">Danke. Wir schreiben dir bald zurück.</span><span class="taken" hidden>Eingegangen. Wir sehen es uns an und schreiben dir unsere Entscheidung.</span><small class="listed" hidden>Schau auch in dein Postfach: Ein Link dort bestätigt deinen Platz auf der Warteliste für Orrery.</small><small class="unlisted" hidden>Wir konnten dich gerade nicht auf die Warteliste für Orrery setzen. Schreib noch einmal mit dem Häkchen, dann versuchen wir es erneut.</small>', 1),
    ("'north-star': 'Tell us about your idea, or where you’re stuck with it. Maybe you have an idea for an app but can’t tell if anyone needs it, or your team argues about priorities every week.',",
     "'north-star': 'Erzähl uns von deiner Idee, oder wo du damit feststeckst. Vielleicht hast du eine Idee für eine App, weißt aber nicht, ob jemand sie braucht, oder dein Team streitet jede Woche über Prioritäten.',", 1),
    ("orrery: 'Where does AI fall short at your company? Maybe your support bot doesn’t know your refund rules, new people ask what the wiki already answers, or your AI writes good emails but gets your prices wrong.',",
     "orrery: 'Wo kommt KI in deiner Firma zu kurz? Vielleicht kennt euer Support-Bot eure Erstattungsregeln nicht, neue Leute fragen, was im Wiki längst steht, oder eure KI schreibt gute Mails, nennt aber falsche Preise.',", 1),
    ("other: 'What’s on your mind? A question, an idea, or just hello. Maybe you’re working on something similar and want to compare notes, or you’d like to work with us.',",
     "other: 'Was beschäftigt dich? Eine Frage, eine Idee oder einfach hallo. Vielleicht arbeitest du an etwas Ähnlichem und willst dich austauschen, oder du möchtest mit uns arbeiten.',", 1),
    ("privacy: 'What should we show you, correct or delete? Say which data it is about: your place on Orrery’s waitlist, your North Star account, or a message you sent us.',",
     "privacy: 'Was sollen wir dir zeigen, berichtigen oder löschen? Sag, um welche Daten es geht: deinen Platz auf der Warteliste für Orrery, dein North-Star-Konto oder eine Nachricht, die du uns geschickt hast.',", 1),
    ("report: 'What is it, and why is it illegal? Say which law or right it breaks, as exactly as you can.',",
     "report: 'Was ist es, und warum ist es rechtswidrig? Sag so genau wie möglich, gegen welches Gesetz oder Recht es verstößt.',", 1),
    ("stop(f.name, 'Enter your name.')", "stop(f.name, 'Gib deinen Namen ein.')", 1),
    ("stop(f.email, 'Enter your email.')", "stop(f.email, 'Gib deine E-Mail-Adresse ein.')", 1),
    ("stop(f.link, 'Say where the content is.')", "stop(f.link, 'Sag, wo der Inhalt ist.')", 1),
    ("stop(f.goodFaith, 'Confirm that what you report is accurate and complete.')", "stop(f.goodFaith, 'Bestätige, dass deine Meldung richtig und vollständig ist.')", 1),
    ('stop(f.email, "That doesn\'t look like an email.")', "stop(f.email, 'Das sieht nicht nach einer E-Mail-Adresse aus.')", 1),
    ("stop(f.message, 'Write a message.')", "stop(f.message, 'Schreib eine Nachricht.')", 1),
    ("say('Sending…')", "say('Wird gesendet…')", 1),
    ("say('Still sending. After a quiet while this takes a few seconds.')", "say('Wird noch gesendet. Nach einer ruhigen Weile dauert das ein paar Sekunden.')", 1),
    ('>Privacy</a><a href="/terms">Terms</a></nav>', '>Datenschutz</a><a href="/terms">Bedingungen</a></nav>', 1),
] + SORRY

NORTH_STAR = COUNTED + [
    # The name's label says what it shows (ATEM, North Star), then where it goes.
    ('aria-label="ATEM North Star, home"', 'aria-label="ATEM North Star, Startseite"', 1),
    ('<a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav>', '<a href="/privacy">Datenschutz</a><a href="/terms">Bedingungen</a></nav>', 1),
    ('<html lang="en">', '<html lang="de">', 1),
    # The title, also the structured data's WebPage name; og:title is the title without "· ATEM".
    ('North Star: one workspace for your idea, with an AI agent · ATEM', 'North Star: ein Arbeitsbereich für deine Idee, mit KI-Agent · ATEM', 2),
    ('content="North Star: one workspace for your idea, with an AI agent"', 'content="North Star: ein Arbeitsbereich für deine Idee, mit KI-Agent"', 1),
    ('content="atem / North Star, with a block cursor"', 'content="atem / North Star, mit einem Blockcursor"', 1),
    # The description, in the head and in the structured data.
    ('North Star is one workspace for your idea: work it out on a canvas, test it against interviews and evidence, compare rivals, set priorities, plan the tasks, and ask an AI agent that knows all of it.',
     'North Star ist ein Arbeitsbereich für deine Idee: Arbeite sie auf einem Canvas aus, prüfe sie an Interviews und Belegen, vergleiche die Konkurrenz, setze Prioritäten, plane die Aufgaben und frag einen KI-Agenten, der alles davon kennt.', 2),
    ('<meta property="og:description" content="One workspace for your idea, and an AI agent that knows all of it.">',
     '<meta property="og:description" content="Ein Arbeitsbereich für deine Idee, und ein KI-Agent, der alles davon kennt.">', 1),
    ('<link rel="canonical" href="https://atem-lab.com/north-star/">', '<link rel="canonical" href="https://atem-lab.com/de/north-star/">', 1),
    ('<meta property="og:url" content="https://atem-lab.com/north-star/">', '<meta property="og:url" content="https://atem-lab.com/de/north-star/">', 1),
    ('<meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="de_DE">',
     '<meta property="og:locale" content="de_DE"><meta property="og:locale:alternate" content="en_US">', 1),
    # The structured data: North Star itself keeps its @id in both languages; the German page is its own.
    ('"url": "https://atem-lab.com/north-star/"', '"url": "https://atem-lab.com/de/north-star/"', 2),
    ('"@id": "https://atem-lab.com/north-star/#page"', '"@id": "https://atem-lab.com/de/north-star/#page"', 1),
    ('"inLanguage": "en", "about"', '"inLanguage": "de", "about"', 1),
    ('"isPartOf": { "@type": "WebSite", "@id": "https://atem-lab.com/#site" }', '"isPartOf": { "@type": "WebSite", "@id": "https://atem-lab.com/de/#site" }', 1),
    ('"item": "https://atem-lab.com/" }', '"item": "https://atem-lab.com/de/" }', 1),
    ('"item": "https://atem-lab.com/north-star/" }', '"item": "https://atem-lab.com/de/north-star/" }', 1),
    ('"applicationSubCategory": "Product discovery and planning"', '"applicationSubCategory": "Product Discovery und Planung"', 1),
    ('"featureList": ["A canvas for problems, customers, ideas and features, linked by why", "Hypotheses that interviews, numbers and observations validate or refute", "The same cards as a list: sort, filter, add columns", "A competitor matrix, feature by feature", "Priorities by impact, effort and evidence", "Tasks, a timeline and a conversation on any card", "Your team on one canvas", "An AI agent that knows every card, link, document and conversation"]',
     '"featureList": ["Ein Canvas für Probleme, Kunden, Ideen und Features, verbunden durch das Warum", "Hypothesen, die Interviews, Zahlen und Beobachtungen bestätigen oder widerlegen", "Dieselben Karten als Liste: sortieren, filtern, Spalten hinzufügen", "Eine Konkurrenzmatrix, Feature für Feature", "Prioritäten nach Wirkung, Aufwand und Belegen", "Aufgaben, eine Zeitleiste und ein Gespräch an jeder Karte", "Dein Team auf einem Canvas", "Ein KI-Agent, der jede Karte, Verbindung, jedes Dokument und Gespräch kennt"]', 1),
    ('</svg>Scroll · how it works</div>', '</svg>Scrollen · so funktioniert’s</div>', 1),
    ('</style><script>addEventListener', '.cap .c{max-width:min(67vw,980px)}</style><script>addEventListener', 1),
    ('>Open North Star</a>', '>North Star öffnen</a>', 1),
    ('>Open North Star<svg', '>North Star öffnen<svg', 2),
    ('>Talk to us</a>', '>Sprich mit uns</a>', 2),
    ('<p>One workspace for your idea: its canvas, tasks and conversations, and an AI agent that knows all of it.</p>',
     '<p>Ein Arbeitsbereich für deine Idee: Canvas, Aufgaben und Gespräche, und ein KI-Agent, der alles davon kennt.</p>', 1),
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
]

PRIVACY = FRAME + COUNTED + [
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>Privacy · ATEM</title>', '<title>Datenschutz · ATEM</title>', 1),
]

TERMS = FRAME + COUNTED + [
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>Terms · ATEM</title>', '<title>Nutzungsbedingungen · ATEM</title>', 1),
]

# Already German: only its frame changes (in English it says so, lang="en").
IMPRESSUM = FRAME + COUNTED + [
    ('<header class="bar" lang="en">', '<header class="bar">', 1),
    ('<footer lang="en">', '<footer>', 1),
]


CONFIRM = FRAME + SORRY + [
    ('<html lang="en">', '<html lang="de">', 1),
    ('<title>Confirm · ATEM</title>', '<title>Bestätigen · ATEM</title>', 1),
    ('<h1>Confirm your place</h1>', '<h1>Platz bestätigen</h1>', 1),
    ('Press the button to join the Orrery waitlist. I then write to you once, when Orrery is ready. You can leave the list at any time with the <a href="/?topic=privacy#talk">contact form</a>.',
     'Drück auf die Schaltfläche, um auf die Orrery-Warteliste zu kommen. Ich schreibe dir dann einmal, wenn Orrery fertig ist. Du kannst die Liste jederzeit über das <a href="/?topic=privacy#talk">Kontaktformular</a> verlassen.', 1),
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
    ('confirm.html', 'de/confirm.html', CONFIRM),
]
