# CalfManager Pro 3.5.25

## Installation ab 3.5.24

Den entpackten Projektinhalt einschließlich .github in das vorhandene GitHub-Projekt übernehmen. Lokale .git und eigene Einstellungen behalten. In GitHub Desktop vor dem Commit beide Änderungen unter .github/workflows sowie die neue Datei tests/quality3525.mjs prüfen. Anschließend Commit und Push ausführen. Nach der Veröffentlichung offene Eingaben speichern, Synchronisierung abwarten und die App aktualisieren.

Keine SQL-Skripte, Edge Functions oder STRATO-Änderungen erforderlich.

## Datenstatus

Auf Smartphones bis 760 Pixel Breite erscheint der Status wieder ohne helles Hintergrundfeld. Antippen öffnet den Dialog. Zeitpunkt der Offline-Kopie und offene Gewichtseinträge sind getrennt. „Erneut abgleichen“ nutzt die gesamte Breite. Die Synchronisierungslogik bleibt unverändert.

## Prüfungen bei GitHub

Die Workflows deploy.yml und showcase-test.yml starten nach den bisherigen Tests sechs Browserprüfungen mit lokalen Testdaten. Die Skripte verwenden Google Chrome und eine separat installierte Playwright-Version. Dafür sind keine weiteren Supabase-Zugangsdaten erforderlich.

Unter Actions den aktuellen Lauf öffnen. Die Zusammenfassung zeigt die Ergebnisse der Browserprüfungen. Bei einem Fehler im Browserlauf stoppt die Veröffentlichung. Im Protokoll unter „Bedienabläufe mit Testdaten prüfen“ steht der betroffene Test. Bei einem Installationsfehler zuvor den Schritt „Browser für die Qualitätssicherung vorbereiten“ prüfen.

## Ausblick auf 3.5.26

Prüfung der installierten App beim Versionswechsel, insbesondere der Update-Anzeige, des ersten Offline-Starts und der Behandlung ungespeicherter Eingaben.
