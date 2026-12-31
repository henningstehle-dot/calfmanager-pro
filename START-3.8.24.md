# CalfManager Pro 3.8.24

## Installation

1. Datenbank sichern. Die bisherigen Migrationen bis 3.8.22 müssen installiert sein. 3.8.23 hatte keine Migration.
2. supabase/migration_3_8_24.sql zuerst im Supabase SQL-Editor ausführen. Die Migration ändert auch für ältere App-Versionen die Rechte der Stallarbeit und beendet das automatische Starten früherer Vorlagen für neu angelegte Kälber. Bereits geplante Termine und Dokumentationen bleiben bestehen.
3. Projektdateien einschließlich tests und public ins vorhandene GitHub-Projekt übernehmen. Lokale Einstellungen und Zugangsdaten beibehalten. Nach erfolgreicher Prüfung Android-Testversion erstellen und die iPhone-Web-App aktualisieren.

## Praxistest im Testbetrieb

- Auf der Übersicht Fütterung links und Kalb anlegen rechts prüfen. Unter Aufgaben erscheinen heutige und überfällige Termine. Lange Texte antippen und die verlinkte Ohrmarke öffnen.
- Unter Fütterung oben + für eine Betriebsaufgabe verwenden. An der Box über + eine Gruppenaufgabe erfassen und ein Kalb abwählen. Die blaue Markierung prüfen. Für Arbeiten am Standort die Art Boxenarbeit wählen.
- Am einzelnen Kalb + antippen, eine Krankheit wählen, Bezeichnung und Termin angeben. Ohne Erkrankung ist eine normale Aufgabe möglich. Die Auswahl der Krankheit dokumentiert sie heute. Beginn bestimmt den ersten Aufgabentag. Serien unterstützen 1 bis 90 Tage und 1 bis 6 Durchführungen täglich.
- Nachkontrollen aus der Fütterung sind Aufgaben. Nachkontrollen aus dem Gesundheitsprofil bleiben separate Fälligkeiten. Behandlungen und Impfungen werden geplant. Eine Aufgabe allein ersetzt keinen Impfnachweis. Vor dem Einsatz Anzahl der Termine und Dokumentation mit Testdaten kontrollieren.
- Eine Box pro Tag aufklappen. Eine Aufgabe für mehrere Kälber zunächst einzeln und dann für die restlichen Tiere bestätigen. Andere Maßnahmen und Folgetage müssen offen bleiben. Nach dem Umstallen bleiben tierbezogene Termine beim Kalb.
- Mit einem Mitarbeiterkonto Boxen, Tränkekurven und MAT-Einstellungen testen. Der Zugang zur Vertragsverwaltung bleibt der Betriebsleitung vorbehalten. Kontoverwaltung und Übertragung der Betriebsleitung bleiben unverändert.
- Abgangsgründe im Testbetrieb prüfen. Beim Abbrechen bleibt das Kalb im Bestand. Nach bestätigtem Abgang Grund im Archiv und Profil kontrollieren.

Bei unklarer Netzantwort vor einer erneuten Buchung die Aufgaben prüfen. Die lokale Datenbankprüfung nutzt eine Ersatzfunktion für den älteren Behandlungskern. Das Projektpaket enthält keine signierte APK.
