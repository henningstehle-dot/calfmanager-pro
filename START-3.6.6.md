# CalfManager Pro 3.6.6

## Update von 3.6.5

1. Sicherung prüfen. Im Supabase SQL Editor die vollständige Datei supabase/migration_3_6_6.sql einmal ausführen. Die Migration setzt die bisherigen Versionen, pg_cron, pg_net und die Projektadresse cm_project_url in Vault voraus. Der Zeitplan beginnt pausiert.
2. Unter Edge Functions eine neue Funktion notify-digest anlegen. Den Beispielcode in index.ts vollständig durch supabase/functions/notify-digest/index.ts ersetzen und deployen. Nur bei dieser Funktion „Verify JWT with legacy secret“ ausschalten und speichern. Die Funktion prüft ein einmalig einlösbares Ticket aus der Datenbank, das 90 Sekunden gültig ist. Sie verwendet SMTP_HOST, SMTP_PORT (465 oder 587), SMTP_USER, SMTP_PASSWORD, INVITE_FROM_EMAIL und die Supabase-Standardvariablen SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY. Keine Schlüssel in GitHub eintragen.
3. Den Inhalt von calfmanager-pro-main in den lokalen Projektordner übernehmen. Änderungen in GitHub Desktop prüfen, committen und mit Push origin übertragen. Veröffentlichung abwarten.
4. Als Plattformadmin mit zweitem Faktor unter Systemstatus → Tägliche Admin-Übersicht den Test anfordern. Nach dem nächsten Fünf-Minuten-Lauf das Protokoll und das Postfach webmaster@calfmanager-pro.de prüfen. Der Test enthält keine Betriebsdaten. Tests sind im Abstand von zehn Minuten möglich.
5. Vor Aktivierung den Empfängerkreis des Postfachs prüfen. Die Übersicht enthält Betriebsnamen und Auszüge aus offenen Hinweisen. Uhrzeit wählen, „Tägliche Mail aktivieren“ anhaken und Zeitplan speichern. Voreinstellung 08:00 Uhr, Ortszeit Berlin. Der Versand startet beim nächsten Lauf ab der gewählten Uhrzeit, gegebenenfalls noch heute. Auch ohne offene Meldungen kommt eine Übersicht.

## Betrieb

Bei eindeutigen Fehlern folgen bis zu zwei weitere Versuche nach fünf und fünfzehn Minuten, für Tagesmails nur am gleichen Kalendertag. Bei unklarer Annahme erst Postfach und SMTP-Protokoll prüfen. Eine SMTP-Annahme garantiert keine Zustellung. Das Protokoll speichert 90 Kalendertage und zeigt bis zu 60 Aufträge. Zum Pausieren Haken entfernen und speichern. Laufende Sendungen können noch ankommen. Sofortwarnungen bleiben aktiv.

Die Kundenerinnerungen sind nur als interne Datenbankansicht vorbereitet. Es erfolgen keine Kundensendungen, Abbuchungen oder neuen Betriebssperren durch dieses Update.

## Lokale Prüfung

Nach npm ci im Hauptordner und im Ordner admin-tests aus dem Hauptordner node admin-tests/check366.mjs und node admin-tests/edge366.mjs ausführen. Die Tests simulieren externe Dienste. Den tatsächlichen Versand im eigenen Projekt wie oben prüfen.
