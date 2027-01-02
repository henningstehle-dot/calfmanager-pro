# CalfManager Pro 3.8.35

Voraussetzung ist Version 3.8.34 inklusive ihrer Migration. Zuerst supabase/migration_3_8_35.sql im SQL-Editor des Testprojekts ausführen. Anschließend die Projektdateien übernehmen und GitHub Actions prüfen.

## Im Testbetrieb prüfen

1. Im Kälberprofil eine ältere Tierarztbehandlung öffnen. Die bisherigen Werte müssen erhalten bleiben.
2. Zwei fiktive Medikamente mit unterschiedlichen Startdaten, Dauern und Häufigkeiten erfassen. Ohne Nachkontrolle speichern. Nach erneutem Öffnen die Angaben in der Historie vergleichen. Es entstehen keine täglichen Medikamentenaufgaben.
3. Einen zweiten Besuch mit Nachkontrolle anlegen. Den vorgeschlagenen Termin (morgen) ändern. Nach dem Speichern die Aufgabenliste für diesen Tag öffnen und genau eine Nachkontrolle für dieses Kalb prüfen.
4. Eine Eingabe abbrechen. Es darf weder ein Besuch noch eine Nachkontrolle entstehen.
