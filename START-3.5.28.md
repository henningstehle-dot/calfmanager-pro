# CalfManager Pro 3.5.28

## Installation ab 3.5.27

Den entpackten Projektinhalt einschließlich .github in das vorhandene GitHub-Projekt übernehmen. Lokale .git und eigene Einstellungen behalten. In GitHub Desktop Änderungen prüfen, Commit und Push ausführen. Nach erfolgreicher Veröffentlichung Eingaben speichern, Synchronisierung abwarten und das angebotene Update bestätigen.

Keine SQL-Skripte, Edge Functions oder STRATO-Änderungen erforderlich.

## Kälberliste

Bis einschließlich 760 Pixel Breite erstellt die App nur die Karten, darüber nur die Tabelle. Die Auswahl wechselt auch beim Drehen des Geräts. Suche und Sortierung bleiben erhalten. Alle Treffer stehen weiterhin für den CSV-Export zur Verfügung.

Die App gruppiert geladene Ereignisse einmal pro Datenstand nach Kalb und ermittelt dabei das jüngste Ereignis je Art. Bei gleichem Datum bleibt wie bisher der erste geladene Eintrag maßgeblich. Auch die Boxennamen werden für den schnellen Zugriff vorbereitet.

## Lokaler Vergleich mit 3.5.27

Chromium mit simulierten Bildschirmgrößen und lokalem Testserver. 503 aktive Kälber, ein archiviertes Kalb und 5.000 zusätzliche Ereignisse. Je fünf Öffnungen aus dem Dashboard mit bereits geladenem Bestand. Gemessen vom Klick bis zum zweiten Animationsframe. Der Median ist der mittlere der fünf sortierten Messwerte.

| Breite | 3.5.27 in ms | 3.5.28 in ms | Median vorher / nachher |
|---|---|---|---|
| 390 Pixel | 264, 463, 301, 330, 383 | 119, 136, 169, 192, 125 | 330 / 136 ms |
| 1366 Pixel | 320, 372, 454, 658, 798 | 169, 281, 369, 210, 231 | 454 / 231 ms |

Die Zahl der untergeordneten HTML-Elemente beider Listenansichten zusammen sank von 13.092 auf 5.533 am Smartphone und 7.559 am Desktop. Die Ergebnisse sind abhängig von Browser, Gerät und Auslastung.

## Gleichzeitige Nutzung und verzögerte Antworten

Betriebsleitung und Mitarbeiter verwendeten in zwei getrennten Browsersitzungen gleichzeitig die Liste desselben Testbetriebs. Zusätzliche 450 ms Wartezeit je REST-Anfrage. Beide konnten das letzte Testkalb über die Suche finden. Der Start bis zur Online-Anzeige benötigte in beiden Versionen rund 2,4 Sekunden. Die Optimierung betrifft vor allem die Darstellung bereits geladener Daten.

Der separate Rechentest ordnete 100.000 Ereignisse 1.000 Kälbern zu. Das ist keine Aussage über Abfragegrenzen oder die Kapazität der produktiven Supabase-Instanz. Die Tests simulierten Verzögerungen, keine begrenzte Bandbreite. Es wurden keine produktiven Daten verändert.

## Wiederholung

Mit installiertem Playwright Core und Chromium lässt sich der zusätzliche Lasttest unter Linux mit CM_LOAD_ONLY=1 node tests/browser.mjs starten. CALFMANAGER_CHROMIUM kann auf die lokale Browserdatei zeigen. Die normalen automatischen Tests umfassen die Zuordnung großer Ereignismengen und den Wechsel zwischen Listenansichten.

## Nächste Version 3.5.29

Geplant ist die abschließende Qualitätskontrolle der Hauptbereiche mit Prüfung von Rollen, Betriebswechsel, Anmeldung, Offline-Start und Update. Nach dem Praxistest steht die Entscheidung zur Freigabe von 3.6.0 an.
