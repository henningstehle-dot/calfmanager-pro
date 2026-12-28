# CalfManager Pro 3.8.3 – Direkt umstallen

Den Inhalt von calfmanager-pro-main in den bestehenden Projektordner übernehmen, einschließlich src/move382.css. Lokale Konfiguration und .git behalten. In GitHub Desktop Änderungen prüfen, committen und pushen. Nach dem Build die App online neu öffnen und die Versionsnummer prüfen.

Keine neue SQL-Migration. Vorausgesetzt werden die vorhandenen Supabase-Funktionen move_farm_calves_320 und move_farm_boxes_320.

## Praxistest im Testbetrieb

1. Stall öffnet sofort die Umstallliste. Über Boxen verwalten und Zurück zum Stall die Navigation prüfen.
2. Ein Kalb per Pfeil auswählen und vor der Zielwahl abbrechen. Die bisherige Zuordnung bleibt erhalten.
3. Mehrere Iglus anhaken, eine Gruppe auswählen und ein Kalb abwählen. Umstallen antippen. Nicht zulässige Ziele sind deaktiviert.
4. Ein Tipp auf einen verfügbaren Namen speichert sofort. Auch Ohne Box ist ein direktes Ziel und hebt die Boxenzuordnung auf.
5. Nach der Erfolgsmeldung neu laden und Zuordnung, Ampeln und Historie prüfen. Bei unklarer Rückmeldung vor einem erneuten Versuch die Belegung kontrollieren.

Die lokalen Browsertests verwenden Testdaten. Der Sondertest läuft in der Browserumgebung des Projekts über CM_MOVE_ONLY=1 node tests/browser.mjs.
