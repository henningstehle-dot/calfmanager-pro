# CalfManager Pro 3.8.11

1. Datenbank sichern und zuerst in der Testumgebung prüfen. In Supabase im SQL Editor die gesamte Datei supabase/migration_3_8_11.sql ausführen. Erst bei routinen_aktiv = true fortfahren.
2. Den Inhalt von calfmanager-pro-main in den bisherigen GitHub-Projektordner kopieren. .git, lokale Einstellungen und eigene Schlüssel behalten. Keine privaten Schlüssel hochladen. Änderungen prüfen, Commit to main und Push origin.
- iPhone · Nach erfolgreichem Pages-Lauf die Web-App aktualisieren und Version 3.8.11 prüfen.
- Android · Actions → Android-Testversion → Run workflow → main. Nach erfolgreichem Lauf unter Artifacts CalfManager-Android-Test herunterladen, entpacken und app-debug.apk installieren. Bei abweichender Testsignatur vor einer Deinstallation alle lokalen Daten abgleichen und auf dem zweiten Gerät kontrollieren.

## Praxistest
- Als Betriebsleitung unter Aufgaben → Betriebsroutinen oder Zahnrad → Aufgabenvorlagen eine Vorlage anlegen. „Für jedes neue Kalb automatisch anlegen“ aktivieren. 0 startet am Anlagetag in Berliner Zeit, 1 am Folgetag. Einmalig oder täglich mit gewünschter Dauer wählen.
- Im Testbetrieb ein aktives Kalb als angemeldetes Teammitglied anlegen. Aufgaben für heute in der Tagesliste prüfen, spätere unter Geplant. Gemeinsam abhaken. Kontrollieren, dass kein anderes Kalb und kein anderer Betrieb betroffen ist.
- Nur aktive automatische Vorlagen wirken bei Neuanlage. Eine Änderung oder Deaktivierung lässt bereits angelegte Aufgaben unverändert. Technische Importe ohne angemeldetes Betriebsmitglied lösen keine Routine aus.
- Auf Smartphone und Tablet die zentrierten Beschriftungen, Boxsymbole und Aufgaben ohne Gesamtzähler prüfen.
- Als Nächstes sollen in 3.8.12 die Teamrechte angeglichen werden. Betriebslöschung und Änderungen an Abo oder Finanzdaten bleiben ausgenommen.
