# CalfManager Pro 3.8.17
1. Im Supabase SQL Editor supabase/migration_3_8_17.sql vollständig ausführen. Die Migration ergänzt die Impftermine um eine Historie der abgehakten Aufgaben. Bestehende Impfeinträge bleiben erhalten.
2. Den Inhalt des entpackten Ordners calfmanager-pro-main in den bisherigen GitHub-Projektordner kopieren. Lokale Einstellungen und Schlüssel behalten. Änderungen prüfen, Commit to main und Push origin.
- iPhone · Nach erfolgreichem Pages-Lauf die Web-App aktualisieren und Version 3.8.17 prüfen.
- Android · Actions → Android-Testversion → Run workflow → main. Nach erfolgreichem Lauf unter Artifacts CalfManager-Android-Test herunterladen, entpacken und app-debug.apk installieren. Bei abweichender Testsignatur vor einer Deinstallation alle lokalen Daten abgleichen und auf dem zweiten Gerät kontrollieren.

## Praxistest
Im Testbetrieb eine Impfung mit fälligem Folgetermin erfassen. Über Übersicht → Aufgaben die Ohrmarke prüfen und den Kreis bei der Folgeimpfung antippen. Nach erneutem Öffnen darf die Aufgabe nicht wieder erscheinen. Zukünftige Termine sind noch nicht abhakbar.

Das Abhaken schließt nur die Erinnerung. Die Funktion speichert den bisherigen Folgetermin, den Titel, die Uhrzeit und die Nutzer-ID in der Historie und leert das Feld für den offenen Folgetermin. Die tatsächliche Impfung und einen neuen Folgetermin bei Bedarf unter Gesundheit → Impfungen dokumentieren.
