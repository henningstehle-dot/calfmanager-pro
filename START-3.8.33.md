# CalfManager Pro 3.8.33 · 1. Januar 2027

Ausgehend von 3.8.32 zuerst supabase/migration_3_8_33.sql im Supabase SQL Editor ausführen. Danach über GitHub Desktop übernehmen, die Android-Testversion neu bauen und auf dem iPhone die Web-App aktualisieren.

## Praxistest im Testbetrieb

1. Betrieb → Gesundheit → Wiederkehrende Aufgaben. Einen Testeintrag antippen, Menge, Einheit, Dauer und Häufigkeit speichern. Das Feld Lebenstag bleibt für sofortigen Beginn leer. Tag 1 ist der Geburtstag.
2. Unter Kalb anlegen die Testmaßnahme antippen. Die Werte prüfen und über Ändern nur für dieses Kalb anpassen. Bei bereits vergangenem Beginn muss ein gültiger Starttag ausgewählt werden.
3. Unter Behandlungspläne zwei fiktive Medikamente mit unterschiedlichen Laufzeiten anlegen. Ein Mitarbeiter kann ebenfalls speichern.
4. Über Fütterung → Plus am Kalb → Krankheit den Testfall melden. In Aufgaben die Ohrmarke und beide Gaben prüfen. Jede Gabe einzeln bestätigen. Ein vorzeitiges Beenden betrifft nur die gewählte Medikamentenserie.
5. Die Ergebnisse auf beiden Geräten vergleichen. Bereits bestehende Pläne werden nicht rückwirkend einem Krankheitsfall zugeordnet.

Die Anwendung berechnet keine Dosierung und prüft keine Wechselwirkungen. Es werden ausschließlich die vom Betrieb eingetragenen Werte verwendet.
