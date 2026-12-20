# CalfManager Pro 3.6.0

## Was sich gegenüber 3.5.29 ändert

Der Funktionsumfang von 3.5.29 bleibt erhalten. Die Versionsanzeige, die Hinweise unter „Was ist neu?“ und die Auswertung im Admin-Dashboard sind auf 3.6.0 abgestimmt. Die App verwendet einen neuen Offline-Cache und übernimmt unveränderte Dateien aus 3.5.29. Ein zusätzlicher Test gleicht die Versionsangaben mit der Paketversion ab.

## Update über GitHub Desktop

1. Offene Eingaben speichern und im Datenstatus prüfen, ob lokale Einträge noch auf den Abgleich warten. Vor dem Update online abgleichen.
2. ZIP entpacken und den Inhalt von calfmanager-pro-main einschließlich .github in den bestehenden Projektordner kopieren. Den Ordner .git und lokale Einstellungen behalten.
3. In GitHub Desktop die Änderungen prüfen, einen Commit für 3.6.0 erstellen und „Push origin“ anklicken. Den erfolgreichen Abschluss der Veröffentlichung in GitHub Actions abwarten.
4. App online öffnen. Falls noch 3.5.29 erscheint, auf die Versionsnummer tippen und „Nach Updates suchen“ wählen. Vor dem Neustart alle Eingaben speichern.

Für bestehende Installationen mit 3.5.29 bleiben Supabase, Edge Functions und STRATO unverändert. Keine früheren SQL-Skripte erneut ausführen.

## Praxistest nach Veröffentlichung

- Oben rechts muss 3.6.0 erscheinen. Im Administratorkonto Systemstatus und Versionsanzeige prüfen.
- Mit einem Betriebskonto Bestand, Kälberprofil, Aufgaben und Fütterung öffnen. Falls mehrere Betriebe verfügbar sind, nach dem Wechsel die Ohrmarken prüfen.
- Nach dem vollständigen Laden kurz offline gehen und die App erneut öffnen. Wieder online gehen und den Datenstatus prüfen.
- Auf gemeinsam genutzten Geräten online abmelden und auf die Anmeldeseite warten.

Bei Problemen Gerät, Version und den letzten Arbeitsschritt festhalten. Solange lokale Einträge ausstehen, die App weder deinstallieren noch ihre Browserdaten löschen.
