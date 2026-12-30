# CalfManager Pro 3.8.21
1. Auf Basis von 3.8.20 die Datenbank sichern und supabase/migration_3_8_21.sql vollständig im SQL Editor von Supabase ausführen. Die Migration ergänzt einen Grundkatalog und je Betrieb eigene Pläne.
2. Den Inhalt des entpackten Ordners calfmanager-pro-main in den bisherigen GitHub-Projektordner kopieren. Lokale Einstellungen und Schlüssel behalten. Änderungen prüfen, Commit to main und Push origin.
- iPhone · Nach erfolgreichem Pages-Lauf die Web-App aktualisieren und Version 3.8.21 prüfen.
- Android · Actions → Android-Testversion → Run workflow → main. Nach erfolgreichem Lauf unter Artifacts CalfManager-Android-Test herunterladen, entpacken und app-debug.apk installieren. Bei abweichender Testsignatur vor einer Deinstallation alle lokalen Daten abgleichen und auf dem zweiten Gerät kontrollieren.

## Praxistest
- Zahnrad → Gesundheit → Krankheiten & Maßnahmenpläne. Acht Einträge werden direkt angezeigt. Über „Weitere Erkrankungen“ oder die Suche sind alle 13 erreichbar.
- Als Betriebsleitung einen Eintrag wählen und eine Maßnahme hinzufügen. Beginn nach 0 Tagen bedeutet Start am Erfassungstag. Dauer und Häufigkeit für jede Maßnahme separat festlegen.
- Für „Behandlung“ eine bestehende Vorlage wählen. Die Werte für Dauer und Häufigkeit werden in den Plan übernommen und können unabhängig von der Vorlage geändert werden. Vorlagen bei Bedarf über Aufgaben → Plus → Behandlung planen anlegen.
- Eine Nachkontrolle ergänzen, speichern und den Plan nach erneutem Öffnen prüfen. Zusätzlich einen eigenen Eintrag anlegen. Beim Wechsel zum Mitarbeiterkonto sollte der Plan nur lesbar sein.
- Dieser Stand verwaltet Vorlagen. Er verändert keine Gesundheitsampel und löst keine Aufgaben oder Medikamentengaben aus. Die Auswahl bei der Fütterung folgt in 3.8.22.
