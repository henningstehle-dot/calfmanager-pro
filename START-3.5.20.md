# CalfManager Pro 3.5.20

## Update von 3.5.19

Den entpackten Projektinhalt einschließlich .github in das vorhandene GitHub-Projekt übernehmen. Lokale .git und eigene Einstellungen behalten. In GitHub Desktop Änderungen prüfen, Commit und Push ausführen. Nach Veröffentlichung offene Eingaben speichern, Synchronisierung abwarten und die App aktualisieren.

Für dieses Update sind keine Änderungen an Supabase, SQL, Edge Functions oder STRATO nötig.

## Änderungen

- Bis 760 Pixel Fensterbreite beim Öffnen der Anmeldung lädt die App den Film mit 810 × 540 Pixeln. Auf größeren Bildschirmen bleibt die bisherige Fassung. Beim Offline-Start erscheint das vorhandene Vorschaubild.
- Das CMan-Logo wird als verlustfreies WebP ausgeliefert. Die PNG-Originaldatei bleibt im Projekt.
- Einladungen, Wachstumseinstellungen, Tränkekurven im Eingabeformular und Standortwechsel im Profil werden erst in der jeweiligen Ansicht abgefragt.
- Beim Aktualisieren verwendet die App unveränderte Dateien mit Inhaltskennung aus dem Cache der Vorversion erneut.

## Kurzer Praxistest

1. Auf dem Smartphone die Anmeldung öffnen und die Versionsnummer nach der Anmeldung prüfen.
2. Ein Kalb mit zugewiesener Tränkekurve zum Bearbeiten öffnen, Auswahl prüfen und abbrechen.
3. Im Kälberprofil die Historie öffnen und Standortwechsel prüfen.
4. In der Teamansicht die Einladungen prüfen.

## Nächste Version 3.5.21

Geplant sind Verbesserungen bei schlechtem Empfang im Stall, ein sichtbarer Status für ausstehende Änderungen und zuverlässigeres Nachsynchronisieren nach Verbindungsabbrüchen.
