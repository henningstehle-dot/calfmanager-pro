# CalfManager Pro 3.8.34 · 2. Januar 2027

Ausgehend von 3.8.33 zuerst supabase/migration_3_8_34.sql im Supabase SQL Editor ausführen. Anschließend die Projektdateien über GitHub Desktop übernehmen, die Android-Testversion neu bauen und auf dem iPhone die Web-App aktualisieren.

## Praxistest im Testbetrieb

1. Über Notizen einen Eintrag anheften und auf einem zweiten Gerät öffnen. Mitglieder desselben Betriebs können gemeinsam bearbeiten und löschen.
2. Fütterung → Ohrmarke → Tierarztbehandlung. Zwei Testeinträge in einem Besuch speichern. Im Kälberprofil und in der Historie prüfen. Es entstehen keine Aufgaben, Medikamente im Katalog oder Änderungen an der Ampel.
3. Aufgaben → Geplante oder wiederkehrende Aufgaben → Impfung → Ohne Tierbezug. Termin speichern und in der Aufgabenliste prüfen.
4. Bei Mit Tierbezug Gruppenbox aufklappen, einzelne Tiere oder ganze Box markieren. Die Suche grenzt die Auswahl auf die Treffer ein. Beim Leeren der Suche bleibt die Auswahl erhalten.
5. Die neuen Tabellen team_notes_3834 und vet_visits_3834 bei der Sicherung berücksichtigen, falls die Sicherung eine feste Tabellenliste verwendet.
