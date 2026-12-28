# CalfManager Pro 3.8.4 – Boxen verwalten

Den Inhalt von calfmanager-pro-main in den bestehenden Projektordner übernehmen, einschließlich src/manage384.css. Lokale Konfiguration und .git behalten. In GitHub Desktop Änderungen prüfen, committen und pushen. Nach dem Build die App online öffnen und Version 3.8.4 prüfen. Keine neue SQL-Migration.

## Test im Testbetrieb als Betriebsleitung

1. Stall → Boxen verwalten öffnen. Über „+ Neu anlegen“ ein leeres Iglu anlegen.
2. Direkt am Eintrag „Bearbeiten“ wählen, Namen ändern und speichern. Bei belegten Plätzen muss Löschen gesperrt bleiben.
3. Den Namen kurz gedrückt halten, zum gewünschten Platz ziehen und loslassen. Alternativ die Pfeile im Bearbeitungsfeld nutzen. Nach dem Neuladen die Reihenfolge prüfen. Die Tiere behalten ihre Boxenzuordnung.
4. Eine Gruppe aufklappen, Ohrmarken und Mutterangaben prüfen. Das leere Testiglu nach Rückfrage löschen.
5. Über „Zurück zum Stall“ wieder zur Umstallansicht wechseln.

Der lokale Test nutzt Beispieldaten und die bestehende Browser-Testumgebung. Aufruf über CM_MOVE_ONLY=1 CM_MANAGE=1 node tests/browser.mjs.
