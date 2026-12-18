# CalfManager Pro 3.5.11

Grundlage ist der bereitgestellte GitHub-Stand 3.5.10 einschließlich regionaler Übersicht und Live Showcase. Es werden keine Konten gelöscht und keine Archivbereinigungen gestartet.

## Einmalige Einrichtung

1. Im richtigen Supabase-Projekt prüfen, ob das eigene Konto in public.platform_admins steht. Den SQL Editor für den Notfall geöffnet lassen. Die Datei supabase/migration_3_5_11.sql vollständig im SQL Editor ausführen. Die Sperre ist bei Erstinstallation aus. Eine vorhandene andere API-Prüfung führt zum Abbruch. In diesem Fall die bestehende Prüfung beibehalten und mit der neuen zusammenführen lassen.
2. Unter Authentication → Hooks den Custom Access Token Hook vom Typ Postgres auf public.cm_token_3511 setzen und aktivieren. Wenn schon ein anderer Token-Hook läuft, beide Prüfungen in einer Funktion zusammenführen. Ohne diesen Schritt können neue Anmeldungen trotz gesperrter Daten-API weiterhin Tokens erhalten. Die Statusanzeige prüft die Daten-API, sie kann den Auth-Hook nicht überprüfen.
3. Die Edge Function recognize-ear-tag mit dem enthaltenen Stand neu bereitstellen, sofern im Einsatz. Das geht im Supabase-Dashboard über Edge Functions → recognize-ear-tag → Code mit dem Inhalt aus supabase/functions/recognize-ear-tag/index.ts. Bestehende Secrets und Einstellungen erhalten. send-team-invite prüft bereits über die Daten-API. admin-delete-user bleibt unverändert.
4. Den Inhalt von calfmanager-pro-main in den vorhandenen lokalen GitHub-Desktop-Projektordner kopieren. package.json muss direkt neben der bisherigen index.html liegen. Den versteckten Ordner .git und lokale Einstellungen behalten. Änderungen kontrollieren, auf main committen und pushen. Der enthaltene GitHub-Actions-Workflow baut die App mit den vorhandenen Projektvariablen und veröffentlicht sie. Installierte Apps vollständig schließen und wieder öffnen.

## Kurzer Funktionstest

In einem ruhigen Zeitfenster mit einem zweiten Testkonto prüfen. Der Schalter betrifft sofort alle Betriebe. Als Plattform-Admin unter Nutzer den Not-Aus zunächst abbrechen, dann bestätigen. Beim bereits angemeldeten Testkonto die Datensperre und anschließend in einem privaten Fenster die abgewiesene Anmeldung prüfen. Plattform-Admins behalten Zugriff. Danach Zugang freigeben, erneut anmelden und eine bestehende Einzelsperre kontrollieren. Die Schaltvorgänge stehen mit Zeitpunkt und Admin-ID in public.cm_lock_log_3511.

Bei ausgefallener Admin-Oberfläche lässt sich die globale Sperre im Supabase SQL Editor aufheben.

```sql
update public.cm_lock_3511 set locked=false where singleton;
```

Der direkte SQL-Notweg umgeht die Schaltprotokollierung. Bei einem fehlerhaft konfigurierten Token-Hook diesen zusätzlich unter Authentication → Hooks prüfen.

## Grenzen

Die serverseitige Sperre greift für neue Daten-API-Anfragen. Bereits übertragene Daten, laufende Vorgänge und getrennte Offline-Geräte lassen sich nicht rückwirkend sperren. Die geöffnete App prüft im Vordergrund alle 15 Sekunden und beim Wiederverbinden. Ältere App-Versionen können lokale Inhalte weiter anzeigen. Service-Keys und externe Dienste sind keine Nutzerkonten. Die Lösung setzt ein eigenes CalfManager-Supabase-Projekt voraus, da die API-Prüfung projektweit wirkt. Weitere Anwendungen oder gesonderte Storage-Buckets im selben Projekt separat prüfen.

## Bedienung

Das Anmeldevideo läuft stumm in Schleife. Bei reduziertem Bewegungsumfang, gemeldetem Datensparmodus oder fehlender Wiedergabe bleibt das mitgelieferte Standbild. Die Videodatei ist rund 17 MB groß und wird nicht in den Offline-Vorrat aufgenommen.

Im Live Showcase bleiben unten Start und Pause. Das Logo oben links oder Escape schließt die Ansicht. Ein Doppelklick auf die Präsentationsfläche wechselt bei unterstützten Browsern ins Vollbild. Die Medienquellen bleiben im Quelltext der Präsentation hinterlegt.
