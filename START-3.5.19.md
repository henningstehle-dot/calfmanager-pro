# CalfManager Pro 3.5.19

## Installation

Den entpackten Projektinhalt einschließlich .github in das vorhandene GitHub-Projekt übernehmen. Die lokale .git und eigene Einstellungen behalten. Änderungen in GitHub Desktop prüfen, Commit und Push ausführen. Nach der Veröffentlichung offene Eingaben speichern, Synchronisierung abwarten und die App aktualisieren.

Für den Wechsel von 3.5.18 auf 3.5.19 sind keine SQL-Skripte, Edge Functions oder STRATO-Änderungen erforderlich.

## Kurzer Praxistest

- Auf dem Desktop bleibt das Original-Logo in der Seitenleiste. Die Versionsnummer rechts oben öffnet weiterhin die Versionshistorie.
- Profil eines Kalbs öffnen. Alle fünf Reiter sollen mittig beschriftet sein. Die gewählte Ampelfarbe bleibt auch im deaktivierten Zustand deutlich sichtbar.
- Bei „Kalb anlegen“ einmal mit leerer Ohrmarke auf Speichern tippen. Fehlende Pflichtangaben werden markiert. Anschließend abbrechen.
- In einer langen Liste nach unten scrollen. Der Pfeil führt zum Seitenanfang.
- Als Admin unter Systemstatus das Protokoll öffnen. Die ID ist über den Namen aufklappbar. Wenn der Name im Verzeichnis fehlt, erscheint eine neutrale Kontobezeichnung.

## Technische Hinweise

Die App formatiert Datumsangaben für die Anzeige. Eingabefelder für Datum und Uhrzeit richten sich nach dem Browser. Die Datenbankwerte bleiben unverändert. Die Formulare sperren paralleles Absenden während eines laufenden Speichervorgangs. Die Sperre gilt pro Formular auf diesem Gerät. Häufige Datenbank- und Verbindungsfehler werden auf Deutsch erklärt.

Im sichtbaren Admin-Dashboard werden Nutzungskennzahlen und Monitoring alle 30 Sekunden abgefragt. Für die Verzeichnis-, Betriebs- und Standortabfragen gilt eine Frist von zwei Minuten. Bei Rückkehr zum Tab, Wiederverbindung und nach Kontoaktionen erfolgt ein vollständiger Abruf. Weitere vorhandene Statusprüfungen behalten ihre eigenen Intervalle.

Die zweite identische Logodatei und ältere Videofassungen fehlen im Paket. Das verwendete CMan-Original und hof-3514.mp4 bleiben enthalten.
