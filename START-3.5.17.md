# CalfManager Pro 3.5.17

1. Wie bisher den Projektinhalt über GitHub Desktop veröffentlichen. Auf die erfolgreiche Bereitstellung warten und die Versionsnummer in der App prüfen. Bis zur Migration bleibt die Meldung zur fehlenden Verbindung mit 3.5.17 möglich.
2. In Supabase unter Edge Functions eine neue Funktion mit dem Namen notify-system erstellen. Vorlage in index.ts vollständig durch supabase/functions/notify-system/index.ts aus diesem Paket ersetzen. Erst diesen Code deployen. Nur bei notify-system die Option „Verify JWT with legacy secret“ deaktivieren und speichern. Die Funktion akzeptiert ausschließlich einen vom Server erzeugten, 90 Sekunden gültigen Einmalauftrag. Bestehende Funktionen, SMTP-Secrets, Vault und Anmelde-Hooks unverändert lassen. Keine Schlüssel in den Code kopieren.
3. Im SQL Editor als postgres nur supabase/migration_3_5_17.sql vollständig ausführen. Voraussetzung sind die vorhandenen Versionen bis einschließlich 3.5.16 mit RLS, pg_cron, pg_net, cm_admin, cm_project_url und STRATO-Registrierungsversand. Frühere Migrationen nicht wiederholen. Die einzige DELETE-Anweisung entfernt alte Größenmessungen. Die erste Systemprüfung kann bei bestehenden Warnungen sofort einen Versandauftrag auslösen.
4. Über den Admin-Zugang mit zweitem Faktor Systemstatus öffnen. Warnungen zuerst prüfen. Wenn keine Störung anliegt, einmal „Testmail senden“ wählen und bestätigen. Der Auftrag läuft im nächsten 5-Minuten-Intervall. Den Eingang im Postfach prüfen. Die Anzeige im Browser wird im Vordergrund etwa einmal pro Minute aktualisiert. Zwischen Tests mindestens zehn Minuten warten.
5. Die nächste Tagesmessung und die nächste automatische Sicherung kontrollieren. Die Größe wird einmal pro UTC-Tag erfasst, maximal 30 Tageswerte. Die Messung umfasst die PostgreSQL-Datenbank einschließlich ihrer internen Sicherungen. Sie bildet keine Tarifgrenze ab.

## Verhalten bei Fehlern

Der neue Zeitplan prüft alle fünf Minuten die Meldungen der bisherigen 15-Minuten-Kontrolle sowie fehlende, unvollständige oder über 26 Stunden alte Sicherungen, eine seit mehr als 35 Minuten ausgebliebene Kontrolle und fehlgeschlagene Registrierungsmails der letzten 24 Stunden. Im Dashboard erscheint eine Warnung, wenn der neue Zeitplan länger als 15 Minuten ausbleibt. Nach Annahme durch den Mailserver wird erst bei geändertem Fehlerstand erneut versendet. Es gibt höchstens drei Versuche je unverändertem Zustand. Bei unklarer Rückmeldung nach Auftragsannahme verhindert eine Sperre Doppelversand. In diesem Fall die Logs von notify-system prüfen. Ein erneuter Versuch nach Behebung ist über einen neuen Fehlerzustand möglich. Eine Testmail kann bei eintretender Störung durch eine echte Warnung ersetzt werden. Kein externer Verfügbarkeitsdienst. Bei Ausfall des Projekts, der Zeitsteuerung oder von SMTP kann die Warnmail selbst ausbleiben.

## Externer Export · optionaler Vorbereitungsstand

tools/backup17.mjs ist ein lokales Hilfsprogramm. Es läuft nicht automatisch und wird von der Web-App nicht aufgerufen. Es benötigt Node.js 22, psql im Suchpfad, einen vertrauenswürdigen Rechner und ein geprüftes Zertifikat. PGHOST, PGUSER und PGSSLROOTCERT für die richtige Datenbank setzen, bei Bedarf PGPORT. Verbindungsziel und Zertifikat vor dem Einsatz prüfen. Das Kennwort nur bei der lokalen Abfrage eingeben. Keine Zugangsdaten ins Repository schreiben. Vorher den neuesten Stand im Dashboard erfolgreich testen.

Beispiel mit getrennten lokalen Laufwerken und vorhandenen Verzeichnissen. K und E anpassen. Den Schlüssel einmal erzeugen, getrennt vom Datenträger sicher aufbewahren und gegen Verlust schützen. Die Schlüsseldatei selbst ist unverschlüsselt. Ohne sie ist die Datei nicht lesbar.

    node tools/backup17.mjs key K:\Schluessel\backup.cmkey
    node tools/backup17.mjs export K:\Schluessel\backup.cmkey E:\Sicherung\stand-2026-12-19.cmp17
    node tools/backup17.mjs verify K:\Schluessel\backup.cmkey E:\Sicherung\stand-2026-12-19.cmp17

Für jeden Export einen neuen Dateinamen wählen. Der Export verschlüsselt den letzten geprüften vollständigen 22-Tabellen-Stand, sofern er der neueste und unter 26 Stunden alt ist. Die Prüfung entschlüsselt im Arbeitsspeicher und kontrolliert Integrität und Zeilenzahlen. Kein automatischer Import, keine Auth-Konten, Storage-Dateien, Funktionen oder vollständige Projektrekonstruktion. Aufbewahrung externer Kopien separat regeln. Vor produktivem Einsatz Verbindung und Wiederherstellung in getrennter Umgebung testen.
