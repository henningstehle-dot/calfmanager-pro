# CalfManager Pro 3.8.5 – Stall

Den Inhalt von calfmanager-pro-main in den bestehenden Projektordner übernehmen. Lokale Konfiguration und .git behalten. In GitHub Desktop Änderungen prüfen, committen und pushen. Nach dem Build die App online öffnen und Version 3.8.5 prüfen. Keine neue SQL-Migration. Die bisherigen Funktionen depart_calves_320 und weaning_346 werden weiterverwendet.

## Praxistest nur mit Testtieren

1. Im Stall einzelne Iglus und eine Gruppe markieren. Abtränken öffnen und Auswahl, Kurven und Dauer prüfen. Schließen ändert nichts. Starten und Abbrechen eines laufenden Plans im Testbetrieb prüfen.
2. Umstallen öffnen. Ein normales Ziel speichert weiterhin sofort. Ohne Box entfernt die Boxenzuordnung und lässt die Tiere im aktiven Bestand.
3. Am Ende der Liste Abgang antippen. Ohrmarken prüfen und zunächst abbrechen. Die Zuordnung muss erhalten bleiben.
4. Mit Testtieren Abgang erneut öffnen, Grund auswählen und bestätigen. Nach Neuladen Bestand, Archiv und Historie überprüfen. Bei unklarer Rückmeldung vor einem erneuten Versuch den Bestand prüfen.
5. Zum Verteilen auf verschiedene Ziele jeweils die Tiere für ein Ziel markieren und umstallen.

Lokaler Sondertest mit simuliertem Backend über CM_MOVE_ONLY=1 CM_EXIT=1 node tests/browser.mjs in der Browser-Testumgebung.
