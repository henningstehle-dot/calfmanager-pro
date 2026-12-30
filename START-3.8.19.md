# CalfManager Pro 3.8.19
1. Voraussetzung ist Version 3.8.18 einschließlich ihrer Migration. Vor dem Update eine Sicherung anlegen. Im Supabase SQL Editor supabase/migration_3_8_19.sql vollständig ausführen. Die Migration ergänzt die Speicherung entfallener Termine und aktualisiert die Aufgabenfunktionen.
2. Den Inhalt des entpackten Ordners calfmanager-pro-main in den bisherigen GitHub-Projektordner kopieren. Lokale Einstellungen und Schlüssel behalten. Änderungen prüfen, Commit to main und Push origin.
- iPhone · Nach erfolgreichem Pages-Lauf die Web-App aktualisieren und Version 3.8.19 prüfen.
- Android · Actions → Android-Testversion → Run workflow → main. Nach erfolgreichem Lauf unter Artifacts CalfManager-Android-Test herunterladen, entpacken und app-debug.apk installieren. Bei abweichender Testsignatur vor einer Deinstallation alle lokalen Daten abgleichen und auf dem zweiten Gerät kontrollieren.

## Praxistest im Testbetrieb
- Übersicht → Aufgaben. Bei „Zweite Impfung“ die Kopfzeile antippen. Die Ohrmarken werden sichtbar. Nur gemeinsam angelegte Gruppen mit gespeicherter Zuordnung werden zusammengefasst.
- Eine künftige Aufgabe antippen. Abbrechen lässt sie offen. „Entfällt“ schließt nur diesen Termin ohne Durchführung. „Vorzeitig erledigt“ speichert den tatsächlichen Zeitpunkt. Über „Alle bearbeiten“ gilt die Entscheidung für alle noch offenen Kälber derselben Gruppe und Durchführung.
- Vorzeitiges Abhaken dokumentiert bereits erledigte Arbeit. Es ändert keinen Behandlungsplan. Arzneimittelgaben nur nach tatsächlicher Durchführung bestätigen. Bei Folgeimpfungen wird die Erinnerung geschlossen, die Impfung separat im Profil dokumentieren.
- Bei einer Serie bleiben spätere Termine erhalten. Die bisherige Vorschau von Betriebs- und Gruppenserien zeigt den nächsten Kalendertag der Serie. Nach vorzeitiger Bearbeitung kann der nächste Eintrag daher erst beim Tageswechsel sichtbar werden.
- Dashboard → Hinweise aufklappen, ganz nach unten scrollen, „Weniger“ und den mittigen Pfeil prüfen.
