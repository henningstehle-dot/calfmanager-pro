# CalfManager Pro 3.8.18
1. Voraussetzung ist Version 3.8.17 einschließlich ihrer Migration. Im Supabase SQL Editor supabase/migration_3_8_18.sql vollständig ausführen. Die neue Lesefunktion ergänzt die Aufgabenliste um die gemeinsame Planung. Bestehende Datensätze bleiben unverändert.
2. Den Inhalt des entpackten Ordners calfmanager-pro-main in den bisherigen GitHub-Projektordner kopieren. Lokale Einstellungen und Schlüssel behalten. Änderungen prüfen, Commit to main und Push origin.
- iPhone · Nach erfolgreichem Pages-Lauf die Web-App aktualisieren und Version 3.8.18 prüfen.
- Android · Actions → Android-Testversion → Run workflow → main. Nach erfolgreichem Lauf unter Artifacts CalfManager-Android-Test herunterladen, entpacken und app-debug.apk installieren. Bei abweichender Testsignatur vor einer Deinstallation alle lokalen Daten abgleichen und auf dem zweiten Gerät kontrollieren.

## Praxistest im Testbetrieb
- Behandlung planen öffnen. Eine Box auswählen, aufklappen, ein Kalb abwählen und ein weiteres aus einer anderen Box ergänzen. Das Minuszeichen kennzeichnet eine Teilauswahl.
- Vorlage wählen, die Dauer leeren und 4 eingeben. Den Beginn und die ausgewählten Kälber vor dem Speichern kontrollieren.
- Unter Übersicht → Aufgaben erscheinen gemeinsam geplante Behandlungen nach Datum und Gabe getrennt. Es werden nur eindeutig zusammengehörige Termine gruppiert.
- Eine fällige Gruppe aufklappen und ein Kalb einzeln bestätigen. „Alle erledigen“ erfasst nur noch offene Kälber dieser Gabe. Bleibt ein Kalb übrig, erscheint es als Einzelaufgabe. Nach dem Neuladen die einzelnen Historien prüfen.
- Bei echten Tieren ausschließlich tatsächlich durchgeführte Gaben bestätigen.
