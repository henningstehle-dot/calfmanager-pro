# CalfManager Pro 3.7.0

## Installation ab 3.6.15

1. Im Supabase SQL Editor die komplette Datei supabase/pruefung_3_7_0.sql ausführen. Die einzelne Abfrage liest ausschließlich. Eine Migration ist nicht erforderlich.
2. Alle sechs Ergebnisse sollen true lauten. Bei false oder Fehler die Veröffentlichung zunächst zurückstellen und den betroffenen Punkt klären. Keine alten Migrationen auf Verdacht erneut ausführen.
3. Inhalt von calfmanager-pro-main in den bisherigen Projektordner übernehmen, einschließlich tests und public. Keine Zugangsdaten oder Sicherungen hochladen. GitHub Desktop öffnen, Änderungen kontrollieren, committen und mit Push origin übertragen. Unter Actions Build und Veröffentlichung prüfen. Keine Änderungen an JWT, Edge Functions, Zeitplänen oder Abrechnung.
4. Eingaben sichern, App aktualisieren und die Versionsanzeige 3.7.0 kontrollieren. Auf einem Testbetrieb die folgenden Punkte prüfen.

## Bedeutung der sechs Ergebnisse

| Spalte | Geprüfter Bereich |
|---|---|
| kernschutz | Zeilenschutz auf farms, farm_members, calves und calf_events aktiviert |
| finanzschutz | Zeilenschutz und kein direkter Lesezugriff für Browserrollen auf fünf interne Tabellen |
| zugangsrechte | Vier Funktionen für angemeldete Konten aufrufbar und für anonyme Nutzer gesperrt |
| testphase | Beide Auslöser für Neuanlagen aktiv |
| indizes | Vier Indizes der Vorversion vorhanden und gültig |
| tagessicherung | Letzte interne Kopie maximal 26 Stunden alt und ohne fehlende Tabellen |

Ein positives Ergebnis bestätigt nur die genannten Eigenschaften. Es ersetzt keine Prüfung aller Zugriffsregeln oder der Wiederherstellbarkeit.

## Abnahme vor Ort

- [ ] Smartphone, Tablet und Desktop zeigen dieselbe Version. Bei großer Schrift bleiben Navigation und Formulare bedienbar.
- [ ] Testkalb über Ohrmarke finden, Profil öffnen, Box wechseln und Historie prüfen.
- [ ] Tränkemenge mit der Betriebsvorgabe vergleichen und Aufgabe über das Mitarbeiterkonto abschließen.
- [ ] Nach Kontowechsel bleiben fremde Daten und das Inhaberportal für Mitarbeiter verborgen.
- [ ] Nach einem vollständigen Online-Start die App offline öffnen, anschließend wieder verbinden und den Datenstatus prüfen.
- [ ] Als Admin Systemprüfung und Sicherungsdatum prüfen. Interne Wiederherstellungsprobe kontrollieren.
- [ ] Eine externe Sicherung in isolierter Umgebung wiederherstellen und separat dokumentieren. Das Werkzeug aus 3.6.15 liefert nur eine Teilkopie.

## Lokale Testgrundlage

npm test und npm run build, neun Gruppen in tests/quality3525.mjs und neun zusätzliche Browserläufe über tests/browser.mjs. tests/check370.mjs prüft den Wechsel aus dem Originalarchiv 3.6.15 und den Offline-Start. admin-tests/check370.mjs prüft die Migrationen und Fehlerfälle der lesenden Abfrage mit einer lokalen Testdatenbank. admin-tests/restore370.mjs nutzt die internen Sicherungsfunktionen mit vier vereinfachten Kerntabellen. admin-tests/backup3615.mjs simuliert die externen Programme. Es wurden keine Kundendaten verwendet.

## Rückweg

Bei einem Fehler im neuen Frontend den vorherigen freigegebenen Stand 3.6.15 über GitHub Desktop erneut veröffentlichen. Bei einem eigenen Release-Commit diesen rückgängig machen, sonst nur die Versionsänderungen zurücknehmen. Anschließend den Veröffentlichungsstatus prüfen, Eingaben sichern und die App erneut öffnen. Keine Website-Daten löschen, solange lokale Änderungen ausstehen. Da 3.7.0 die Datenbank nicht verändert, ist keine Rückmigration erforderlich.

## Reihenfolge

3.8.0 umfasst die fachlichen Erweiterungen. Als erster Schritt sollen Henning und Nikolas die Praxisfälle für Kälber, Fütterung und Aufgaben priorisieren. Die Kommerzialisierung mit Zahlungsanbieter, Buchhaltung und Preisentscheidungen folgt in 3.9.0. Die Marktreife wird für 4.0.0 gesondert beurteilt.
