# CalfManager Pro 3.5.18

## Installation

Ausgehend von der eingerichteten Version 3.5.17 den Inhalt von calfmanager-pro-main einschließlich .github ins vorhandene GitHub-Projekt übernehmen. Lokale Einstellungen und .git behalten. In GitHub Desktop Änderungen prüfen, Commit und Push ausführen. Nach erfolgreicher Bereitstellung die installierte Version über die Kopfzeile prüfen. Im laufenden Betrieb vor der Aktualisierung Eingaben speichern und den Abgleich abwarten.

Keine SQL-Migration, keine neuen Supabase-Funktionen und keine Änderungen an STRATO. Ältere SQL-Dateien im Projekt bitte nicht erneut ausführen.

## Praxistest ohne Datensatz anzulegen

1. Kälber → Kalb anlegen. Eine Test-Ohrmarke eintragen und Abbrechen wählen. „Weiter bearbeiten“ muss die Eingabe erhalten. Erneut Abbrechen und „Verwerfen“ wählen.
2. Im Kälberprofil eine Aufgabe öffnen, eine Bemerkung eingeben, Schließen wählen und weiterbearbeiten. Danach verwerfen.
3. Am oberen Online-Status die letzte Offline-Kopie und offene Übertragungen prüfen. Bei ausstehenden Einträgen die App-Daten auf dem Gerät erhalten.
4. Über die Versionsnummer die Änderungshistorie aufrufen.

## Umfang

Dialoge im App-Design mit Fokus auf der sicheren Option und Tastaturbedienung. Die zweite Rückfrage bei der Umstellung auf Grün entscheidet ausschließlich über offene Krankheitsfälle. „Offen lassen“ belässt die Fälle offen.

Der Verwerfschutz reagiert unter anderem auf Eingaben in Kalb-, Ereignis-, Aufgaben-, Behandlungs-, Profil-, Betriebs-, MAT- und Tränkekurvenformularen. Keine automatische Entwurfsspeicherung. Das Schließen oder Neuladen des Browserfensters kann einen systemeigenen Hinweis auslösen. Bei abruptem Beenden oder erzwungener Abmeldung können Eingaben verloren gehen. Die vorhandenen Offline-Funktionen bleiben auf ihren bisherigen Umfang beschränkt.

## Lokale Tests

npm test und npm run build. Die Browserprüfungen in tests/browser.mjs verwenden Testdaten. Für die zusätzliche Prüfung der Eingaben vor dem Start CM_COMFORT_ONLY=1 setzen. Für beide Varianten werden Chromium und Playwright Core benötigt.
