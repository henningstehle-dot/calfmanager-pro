# CalfManager Pro 3.8.2 – Kälber umstallen

Das Paket enthält den Projektstand für GitHub Desktop. Den Inhalt von calfmanager-pro-main in den bestehenden Projektordner übernehmen, einschließlich src/move382.css. Die lokale Konfiguration und .git behalten. Änderungen kontrollieren, committen und pushen. Nach erfolgreichem Build die App online neu öffnen und die Versionsnummer prüfen.

Keine neue SQL-Migration. Vorausgesetzt werden die vorhandenen Supabase-Funktionen move_farm_calves_320 und move_farm_boxes_320. Die lokalen Tests verwenden Testdaten.

## Praxistest im Testbetrieb

1. Stallübersicht öffnen und Boxen und Gruppen wählen. Der Pfeil neben der Ampel öffnet die Zielauswahl. Die Ampel bleibt unverändert.
2. Vorne mehrere Iglus anhaken. Eine Gruppe am Kopf auswählen, öffnen und ein Kalb abwählen. Der Strich kennzeichnet die Teilauswahl.
3. Über „Umstallen“ oder den Pfeil einer markierten Zeile die gemeinsame Auswahl aufrufen. Der Pfeil einer unmarkierten Zeile betrifft nur diese Zeile.
4. Ohrmarken, Ziel und Belegung prüfen, zunächst abbrechen. Ein belegtes Einzeliglu darf kein Ziel sein.
5. Online mit Testtieren bestätigen. Nach Neuladen die Zuordnung, Ampeln und Historie kontrollieren. Bei einer unbestätigten Antwort vor einem erneuten Versuch die Belegung prüfen.

Lokaler Sondertest mit der Browserumgebung des Projekts über CM_MOVE_ONLY=1 node tests/browser.mjs.
