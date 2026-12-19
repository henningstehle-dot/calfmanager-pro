# CalfManager Pro 3.5.16

## Einrichten

1. Wie bisher den entpackten Projektinhalt einschließlich .github mit GitHub Desktop veröffentlichen. Das vorhandene .git behalten. Auf GitHub Pages die Version 3.5.16 prüfen.
2. Im Supabase SQL Editor des bestehenden Projekts als postgres nur supabase/migration_3_5_16.sql vollständig ausführen. Voraussetzung sind die bereits eingerichteten Versionen 3.5.14 und 3.5.15 samt pg_cron und STRATO-Mailversand. Frühere Skripte und Edge Functions unverändert lassen. Die Installation läuft in einer Transaktion und erstellt sofort die erste Kopie. Bei Fehlern zuerst die Meldung prüfen.
3. Mit zweitem Faktor anmelden. Administration → Systemstatus öffnen. Die Betriebs- und Kälberzahlen sowie „Gesicherte Tabellen“ prüfen. Fehlende Tabellen mit der tatsächlich genutzten Konfiguration abgleichen. Warnungen vor einer Freigabe klären.
4. „Wiederherstellung testen“ wählen. Datum der erfolgreichen Probe kontrollieren. Die App erstellt nur kurzlebige Kopien, prüft Lesbarkeit, Zeilenzahlen, Spalten und Zuordnung zwischen Betrieben, Kälbern und Ereignissen und entfernt die Testtabellen wieder. Die Probe ändert keine produktiven Betriebsdaten. Bei größeren Datenmengen kann das API-Zeitlimit greifen. Dann die Probe im SQL Editor mit dem passenden UTC-Tag und false durchführen.
5. Am Folgetag kontrollieren, dass die zweite Sicherung vorliegt und die Prüfzeit fortschreitet. Am Installationstag bleibt die erste Kopie maßgeblich.

## Umfang und Grenzen

Eine Kopie pro UTC-Tag, planmäßig 02:17 Uhr bei Cron-Zeitzone UTC. Bis zu sieben Kalendertage im privaten Schema cm_safe16. Fehlgeschlagene oder deaktivierte Zeitpläne können die Aufbewahrung beeinflussen. Bei laufender Bereinigung verfallen auch ohne neue Sicherung alte Kopien. Die Kopien enthalten auch Daten, die später im Betrieb gelöscht werden. Aufbewahrung und Speicherplatz berücksichtigen. Obergrenze 12 MiB je JSONB-Datenstand vor Speicherung. Bei Überschreitung scheitert die Sicherung. Die 15-Minuten-Prüfung warnt bei über 26 Stunden ohne Kopie. Bei über 35 Minuten ohne Prüfung warnt die App im Systemstatus. Keine externe Alarmierung bei Projektausfall.

Die Liste in cm_safe16.capture umfasst maximal 22 Tabellen für Betriebe, Mitgliedschaften, Kälber, Boxen, Ereignisse, Behandlungen, Tränke, Aufgaben und Einstellungen. Weitere Tabellen werden nicht automatisch aufgenommen. Kein vollständiges Projektbackup. Insbesondere fehlen Auth-Konten, Dateien aus Storage, Schema, Funktionen, Schlüssel, Zugriffsregeln und nicht synchronisierte Änderungen. Eine unabhängige verschlüsselte Sicherung außerhalb dieses Projekts bleibt erforderlich. Keine Sicherungsdaten in GitHub oder auf öffentlichem Webspace ablegen.

## Datenrettung nur im Bedarfsfall

Als postgres in Supabase verfügbare UTC-Tage prüfen.

    select day, made, tested, missing, sizes from cm_safe16.copies order by day desc;

Im folgenden Beispiel das Datum durch einen vorhandenen UTC-Tag ersetzen. Mit false wird nur getestet.

    select cm_safe16.restore_copy(date '2026-12-19', false);

Zur separaten Datenrettung mit true wird ein privates Schema cm_restore_YYYYMMDD dauerhaft angelegt. Bestehende Schemas mit demselben Namen werden nicht überschrieben.

    select cm_safe16.restore_copy(date '2026-12-19', true);

Diese Tabellen enthalten Daten ohne produktive Regeln und sind ausschließlich zur Auswertung durch die Datenbankadministration gedacht. Der dauerhafte Rettungsbereich wird nicht automatisch bereinigt und blockiert bis zu seiner Entfernung weitere Proben desselben Tages. Vor gezielter Rückübernahme aktuelle Daten unabhängig sichern, Betriebszuordnung, Abhängigkeiten und zwischenzeitliche Änderungen prüfen. Kein automatisches Zurückschreiben. Rettungskopie nach Abschluss kontrolliert entfernen.
