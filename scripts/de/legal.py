"""The German of the legal texts, block by block in the English page's order (see scripts/de.py).

Each string is the inside of one heading, paragraph or list item. Links keep their English paths: de.py points them
at /de/. The reader is addressed as "Sie" here (the product pages say "du").
"""

PRIVACY = [
    # h1, sub
    'Daten&shy;schutz',
    'Datenschutzerklärung · atem-lab.com, north-star.atem-lab.com',
    'Diese Erklärung gilt für atem-lab.com: die Startseite, die Orrery-Warteliste und North Star: die <a href="/north-star/">Produktseite</a> und die App unter <a href="https://north-star.atem-lab.com/">north-star.atem-lab.com</a>. Die Startseite und die Produktseite setzen keine Cookies, verfolgen Sie nicht und laden ihre Schriften von dieser Website statt von Google. Die Seiten gibt es auf Englisch und Deutsch: Ohne Ihre Wahl wird einem auf Deutsch eingestellten Browser die deutsche Seite gezeigt. Wenn Sie mit dem Sprachumschalter eine Sprache wählen, merkt sich Ihr Browser diese Wahl in seinem lokalen Speicher (ein Eintrag, <code>lang</code>); sie wird nirgendwohin gesendet und ist für das, was Sie verlangt haben, unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG).',

    '<b>01</b>Verantwortlicher',
    'Atahan Kılıç, Anschrift wie im <a href="/impressum">Impressum</a>, <a href="mailto:atahankilic.dev@gmail.com">atahankilic.dev@gmail.com</a>',

    '<b>02</b>Hosting und Zählung der Seitenaufrufe',
    'Die Website wird bei GitHub Pages gehostet (GitHub Inc., USA). Wenn Sie eine Seite öffnen, verarbeitet GitHub Ihre IP-Adresse und technische Anfragedaten (Browser, Zeitpunkt, angeforderte Datei) in seinen Server-Logs, um die Website auszuliefern und zu schützen. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse am sicheren Betrieb einer Website). GitHub ist nach dem EU-US Data Privacy Framework zertifiziert. Siehe <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">GitHubs Datenschutzerklärung</a>.',
    'Ich zähle, wie oft jede Seite geöffnet wird. Dafür zeigen die Startseite, die Produktseite, diese Erklärung, die Nutzungsbedingungen und das Impressum ein unsichtbares Bild, das mein eigener Server sendet (api.atem-lab.com, bei Amazon Web Services in Stockholm, Schweden). Ich speichere nur Summen: welche Seite, in welcher Sprache, an welchem Tag, wie oft. Dafür wird auf Ihrem Gerät nichts gespeichert und nichts ausgelesen, Sie erhalten keine Kennung, und ich kann nicht erkennen, ob zwei Aufrufe von derselben Person kamen. Wie bei jeder Anfrage sendet Ihr Browser Ihre IP-Adresse und technische Anfragedaten; mein Server verwendet sie nur, um zu antworten, prüft, ob das Bild von dieser Website aus angefordert wurde, und speichert beides nicht. Die Summen sagen nichts über eine Person aus, deshalb bewahre ich sie unbefristet auf. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse daran, zu wissen, welche Seiten gelesen werden). Amazon Web Services EMEA SARL (Luxemburg) verarbeitet dies in meinem Auftrag auf Grundlage seiner Auftragsverarbeitungsbedingungen; sollten Daten in die USA gelangen, stützt sich das auf das EU-US Data Privacy Framework.',

    '<b>03</b>Die Orrery-Warteliste',
    'Wenn Sie sich auf die Warteliste setzen, wird Ihre E-Mail-Adresse an eine Funktion gesendet, die ich bei Google Cloud betreibe (Google Cloud Functions, Region europe-west1, Belgien), und mit dem Namen des Produkts, der Sprache der Seite, von der aus Sie sich eingetragen haben (damit die E-Mails in dieser Sprache kommen), und dem Zeitpunkt Ihrer Anmeldung in Google Cloud Firestore gespeichert (Region europe-west3, Frankfurt). Ich verwende sie nur, um Ihnen zu schreiben, wenn Orrery fertig ist. Für nichts anderes.',
    'Wenn Sie das Formular absenden, wird die Adresse als unbestätigt gespeichert, und Sie erhalten eine E-Mail mit einem Link. Erst wenn Sie auf jener Seite auf die Schaltfläche drücken, stehen Sie auf der Liste; ich speichere die Zeitpunkte Ihrer Anfrage und Ihrer Bestätigung, um Ihre Einwilligung nachweisen zu können. Eine nicht bestätigte Adresse wird nach etwa 7 Tagen gelöscht. Wer sich vor dem 25. November 2026 eingetragen hat, wurde nicht um Bestätigung gebeten. Die Bestätigungs-E-Mail wird über Resend versendet, das im nächsten Absatz beschrieben ist.',
    'Wenn Sie bestätigen, geht eine Benachrichtigung mit Ihrer E-Mail-Adresse, dem Namen des Produkts und der Zahl der Personen auf der Liste an mein eigenes Postfach (Gmail, Google Ireland Ltd.), und zwar über Resend (Plus Five Five, Inc., San Francisco, USA), einen E-Mail-Dienst, der sie in meinem Auftrag auf Grundlage seines Auftragsverarbeitungsvertrags verarbeitet. Resend verarbeitet Daten überwiegend in den USA; nach eigenen Angaben ist es nach dem EU-US Data Privacy Framework zertifiziert und verwendet zusätzlich die EU-Standardvertragsklauseln. Siehe <a href="https://resend.com/legal/privacy-policy" rel="noopener">Resends Datenschutzerklärung</a>. Ihre Adresse wird an niemanden sonst weitergegeben.',
    'Rechtsgrundlage: Ihre Einwilligung, Art. 6 Abs. 1 lit. a DSGVO. Die Aufbewahrung unbestätigter Adressen für diese Tage, der Nachweis Ihrer Einwilligung und die Tagesgrenzen gegen Missbrauch (Zähler ohne Adressen) beruhen auf Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse). Sie können Ihre Einwilligung jederzeit widerrufen, per E-Mail an mich oder über das <a href="/?topic=privacy#talk">Kontaktformular</a>; ich lösche dann Ihre Adresse und die Benachrichtigung. Andernfalls lösche ich die Liste und die Benachrichtigungen, sobald ich allen darauf geschrieben habe, dass Orrery fertig ist.',
    'Wenn Sie das Formular absenden, verarbeitet außerdem Google Ihre IP-Adresse und Anfragedaten in seinen Logs, um die Funktion zu betreiben und zu schützen. Google (Google Ireland Ltd., Dublin; Daten können auch von Google LLC, USA, verarbeitet werden) verarbeitet dies in meinem Auftrag auf Grundlage seiner Auftragsverarbeitungsbedingungen; Übermittlungen in die USA stützen sich auf das EU-US Data Privacy Framework.',

    '<b>04</b>North Star',
    'North Star ist ein gemeinsamer Arbeitsbereich, für den ein Konto nötig ist. Seine Daten werden bei Google Firebase gespeichert (Google Ireland Ltd.; Cloud Firestore und Cloud Storage in Frankfurt, Realtime Database und Cloud Functions in Belgien):',
    '<strong>Anmeldung:</strong> mit Ihrem Google-Konto (Firebase Authentication, dessen Kontodaten Google in den USA verarbeiten kann). North Star erhält von Google Ihren Namen, Ihre E-Mail-Adresse, Ihr Profilbild und eine Nutzer-ID und hält Ihre Anmeldung im Speicher Ihres Browsers.',
    '<strong>Was Sie erstellen:</strong> die Workspaces, Canvases, Karten, Dokumente, Dateien, Kommentare und Aufgaben, die Sie und die Personen, mit denen Sie sie teilen, anlegen, und wer Mitglied welches Workspace ist.',
    '<strong>Anwesenheit:</strong> Solange Sie in einem Workspace sind, sehen die anderen Mitglieder, dass Sie da sind, wo Ihr Cursor steht und was Sie ausgewählt haben.',
    '<strong>Einstellungen und was Sie gesehen haben:</strong> Ihre Anzeigeeinstellungen sowie Ihr eigener KI-Schlüssel und dessen Verbrauch, falls Sie einen verwenden, bleiben in Ihrem Browser; welche Hinweise Sie gesehen haben, wird zusätzlich bei Ihrem Konto gespeichert.',
    '<strong>Der Speicher Ihres Browsers:</strong> North Star verwendet Local Storage und IndexedDB für Ihre Anmeldung, Ihre Einstellungen und eine Offline-Kopie Ihrer Workspaces, und die Firebase-Bibliothek legt dort schon beim Öffnen der Seite einen kleinen eigenen Eintrag an (ihren Anmeldespeicher und ihren „Heartbeat“ der Bibliotheksversionen). Es gibt keine Werbe- oder Analyse-Cookies. Ich halte diese Speicherung für unbedingt erforderlich für den Dienst, den Sie verlangen (§ 25 Abs. 2 Nr. 2 TDDDG).',
    '<strong>Technische Daten:</strong> Google verarbeitet Ihre IP-Adresse und Anfragedaten, wenn North Star Daten liest oder speichert, um den Dienst auszuliefern und zu schützen.',
    '<strong>Der KI-Assistent:</strong> freiwillig. Mit Ihrem eigenen API-Schlüssel von OpenAI oder Anthropic sendet Ihr Browser Ihre Anfragen und die dafür nötigen Workspace-Inhalte direkt an diesen Anbieter, nach Ihrer eigenen Vereinbarung mit ihm; Ihr Schlüssel bleibt in Ihrem Browser. Wenn der Agent im Web sucht, führt der Anbieter die Suche aus, und die Suchbegriffe können Workspace-Inhalte enthalten. Mit einem Workspace-Schlüssel, den die Inhaber festlegen, laufen die Anfragen über eine Funktion, die ich bei Google Cloud betreibe, zu OpenAI (OpenAI Ireland Ltd.; möglicherweise OpenAI, L.L.C., USA), und die Zahl der Anfragen und Tokens pro Person wird protokolliert, niemals die Nachrichten. Dieser Schlüssel gehört demjenigen, der ihn festgelegt hat: OpenAI verarbeitet die Anfrage nach der Vereinbarung dieses Kontos mit OpenAI, dessen API-Bedingungen besagen, dass API-Daten standardmäßig nicht zum Training seiner Modelle verwendet werden.',
    '<strong>Verschriftlichte Aufnahmen:</strong> freiwillig und nur, wenn jemand, der eine Aufnahme bearbeiten darf, es verlangt; die App sagt vorher, dass der Ton an OpenAI geht, was es kostet und wessen Schlüssel zahlt. Eine Funktion, die ich bei Google Cloud in Belgien betreibe, teilt die Aufnahme dann in Stücke und sendet den Ton an OpenAI (OpenAI Ireland Ltd.; möglicherweise OpenAI, L.L.C., USA), das den Text zurückgibt. Der Text wird bei der Aufnahme gespeichert, für die Personen, die sie öffnen können. Wenn Sie einen eigenen, in Ihrem Browser gespeicherten Schlüssel verwenden, wird er dafür mitgesendet, auf dem Server verschlüsselt aufbewahrt und gelöscht, sobald die Verschriftlichung endet. Dauer und Kosten werden pro Person protokolliert, niemals der Ton oder der Text. Eine Aufnahme kann Stimmen anderer enthalten: Nehmen Sie andere nur mit deren Einwilligung auf, und lassen Sie Aufnahmen nur mit deren Einwilligung verschriftlichen.',
    'Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Erbringung des Dienstes, für den Sie sich angemeldet haben) und Art. 6 Abs. 1 lit. f DSGVO (dessen Sicherheit). Sie können die App ab 16 Jahren nutzen. Ihre Daten werden aufbewahrt, solange Ihr Konto und Ihre Workspaces bestehen; wer einen Workspace löscht, löscht dessen Inhalt. Ihr Konto können Sie unter Einstellungen → Konto löschen: Das löscht das Konto, die Workspaces, in denen nur Sie sind, und Ihre privaten Dokumente und Chats in anderen; was Sie in geteilten Workspaces erstellt haben, bleibt für die anderen ohne Ihren Namen bestehen, außer wo ein Name in einen Text getippt wurde. Bei Dateien kann es etwa einen Tag dauern, bei Backups bei Google etwas länger. Google verarbeitet Daten in meinem Auftrag auf Grundlage seiner Auftragsverarbeitungsbedingungen; Übermittlungen in die USA stützen sich auf das EU-US Data Privacy Framework, soweit der Anbieter danach zertifiziert ist, und sonst auf die EU-Standardvertragsklauseln.',

    '<b>05</b>E-Mail und das Kontaktformular',
    'Wenn Sie mir eine E-Mail schreiben oder das <a href="/#talk">Kontaktformular</a> verwenden, nutze ich Ihren Namen, Ihre Adresse und Ihre Nachricht nur, um zu antworten und um eine Meldung rechtswidriger Inhalte zu bearbeiten. Das Formular wird über eine Funktion bei Google Cloud (Belgien) und Resend an mein Gmail-Postfach gesendet und von mir nirgendwo sonst gespeichert. Ich lösche Nachrichten, wenn sie erledigt sind und keine gesetzliche Pflicht und kein Anspruch sie mehr erfordert. Rechtsgrundlage: Art. 6 Abs. 1 lit. b und f DSGVO; bei Meldungen und Anfragen zu Ihren Rechten Art. 6 Abs. 1 lit. c DSGVO.',

    '<b>06</b>Ihre Rechte',
    'Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch gegen die Verarbeitung (Art. 15–21 DSGVO) sowie das Recht, eine Einwilligung jederzeit mit Wirkung für die Zukunft zu widerrufen (Art. 7 Abs. 3 DSGVO). Um sie auszuüben, schreiben Sie mir eine E-Mail oder nutzen Sie das <a href="/?topic=privacy#talk">Formular zu Ihren Daten</a>. Außerdem haben Sie das Recht, sich bei einer Aufsichtsbehörde zu beschweren, zum Beispiel beim Bayerischen Landesamt für Datenschutzaufsicht (BayLDA).',

    'Stand: 29. Dezember 2026',
]

TERMS = [
    'Nutzungs&shy;bedingungen',
    'Nutzungsbedingungen · North Star · north-star.atem-lab.com',
    'Diese Bedingungen gelten für die Nutzung von North Star, einem Arbeitsbereich zum Ausarbeiten von Ideen, den Atahan Kılıç kostenlos anbietet (siehe <a href="/impressum">Impressum</a>). Mit der Anmeldung stimmen Sie ihnen zu. Wie mit personenbezogenen Daten umgegangen wird, steht in der <a href="/privacy">Datenschutzerklärung</a>.',

    '<b>01</b>Ihr Konto',
    'Sie melden sich mit einem Google-Konto an und müssen mindestens 16 Jahre alt sein. Sie können jederzeit aufhören: Einstellungen → Konto → löschen. Wer sein Konto löscht, löscht die Workspaces, in denen nur er ist; was Sie in geteilten Workspaces erstellt haben, bleibt dort ohne Ihren Namen. Exportieren Sie vorher, was Sie behalten möchten (Einstellungen → Export).',

    '<b>02</b>Was Sie erstellen',
    'Was Sie in North Star einstellen, bleibt Ihres. Sie erlauben mir, es zu speichern, den Mitgliedern seines Workspace zu zeigen und es so weit zu verarbeiten, wie der Betrieb von North Star es erfordert, solange es dort liegt. Die Inhaber eines Workspace entscheiden, wer darin ist, und dürfen ändern oder löschen, was darin ist.',

    '<b>03</b>Was nicht erlaubt ist',
    'rechtswidrige Inhalte oder Inhalte, die Rechte anderer verletzen (Urheberrecht, Marken, Privatsphäre, Persönlichkeitsrecht)',
    'personenbezogene Daten anderer ohne Rechtsgrundlage',
    'Schadsoftware, Angriffe, das Umgehen von Zugriffsbeschränkungen oder eine Nutzung, die den Dienst gefährdet',

    '<b>04</b>Inhalte melden, und was dann geschieht',
    'Jeder kann rechtswidrige Inhalte über das <a href="/?topic=report#talk">Meldeformular</a> melden. Workspaces sind privat, und ich überwache sie nicht allgemein und setze keine automatisierten Werkzeuge zu ihrer Moderation ein. Eine Meldung wird von einem Menschen geprüft, sorgfältig und ohne unangemessene Verzögerung, und wer sie geschickt hat, erfährt die Entscheidung. Sind Inhalte rechtswidrig oder verstoßen sie gegen diese Bedingungen, kann ich sie entfernen oder den Zugang zu ihnen sperren und Konten aussetzen, die das schwerwiegend oder wiederholt tun. Wer betroffen ist, erfährt, was getan wurde und warum, soweit seine Adresse bekannt ist, und kann widersprechen, indem er zurückschreibt; außerdem steht der Weg zu einem Gericht offen.',
    'Kontaktstelle nach Art. 11 und 12 des Digital Services Act, für Nutzer und Behörden: <a href="mailto:atahankilic.dev@gmail.com">atahankilic.dev@gmail.com</a> oder das <a href="/#talk">Kontaktformular</a>, auf Deutsch oder Englisch.',

    '<b>05</b>Der KI-Assistent',
    'Der Agent ist ein KI-System, kein Mensch. Was er schreibt, kann falsch oder unvollständig sein: Prüfen Sie es, bevor Sie sich darauf verlassen. Mit Ihrem eigenen API-Schlüssel gilt für dessen Nutzung und Kosten Ihre Vereinbarung mit dem jeweiligen Anbieter.',

    '<b>06</b>Verfügbarkeit und Änderungen',
    'North Star ist kostenlos und in Entwicklung. Ich kann es ändern oder einstellen. Wenn ich es einstelle, sage ich es Ihnen, soweit möglich, mindestens 30 Tage vorher, damit Sie Ihre Daten exportieren können. Wichtige Änderungen dieser Bedingungen werden in North Star oder per E-Mail angekündigt, bevor sie gelten; sind Sie nicht einverstanden, können Sie Ihr Konto löschen.',

    '<b>07</b>Haftung',
    'Ich hafte unbeschränkt für Vorsatz und grobe Fahrlässigkeit, für Schäden aus der Verletzung des Lebens, des Körpers oder der Gesundheit, nach dem Produkthaftungsgesetz sowie soweit ich eine Garantie übernommen oder einen Mangel arglistig verschwiegen habe. Bei leichter Fahrlässigkeit hafte ich nur für die Verletzung einer wesentlichen Vertragspflicht und dann nur für den vorhersehbaren, vertragstypischen Schaden. Im Übrigen ist die Haftung für leichte Fahrlässigkeit ausgeschlossen.',

    '<b>08</b>Recht',
    'Es gilt deutsches Recht. Sind Sie Verbraucher, bleiben Ihnen die zwingenden Schutzvorschriften des Staates erhalten, in dem Sie leben. Ich nehme an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle nicht teil und bin dazu nicht verpflichtet.',

    '25. November 2026',
]

BLOCKS = {'privacy.html': PRIVACY, 'terms.html': TERMS}
