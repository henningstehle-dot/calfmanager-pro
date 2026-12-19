# CalfManager Pro 3.5.21

## Installation ab 3.5.20

Den entpackten Projektinhalt einschließlich .github in das vorhandene GitHub-Projekt übernehmen. Lokale .git und eigene Einstellungen behalten. In GitHub Desktop Änderungen prüfen, Commit und Push ausführen. Nach der Veröffentlichung offene Eingaben speichern, Synchronisierung abwarten und die App aktualisieren.

Keine SQL-Skripte, Edge Functions oder STRATO-Änderungen erforderlich.

## Bei schlechtem Empfang

- Im Datenstatus oben siehst du die letzte lokale Kopie und bei Übertragungsproblemen den nächsten automatischen Versuch. Ein manueller Abgleich bleibt möglich.
- Bei aktiver App werden fehlerhafte Abrufe von Bestand, Ereignissen, Teammitgliedern und Boxen nach 3, 6, 12, 24, 48, 96 und anschließend jeweils 120 Sekunden wiederholt. Im Hintergrund pausieren die geplanten Versuche.
- Noch gespeicherte Gewichtseinträge älterer Versionen verwenden beim erneuten Senden dieselbe Kennung. Dauerhafte Ablehnungen wie fehlende Berechtigungen erfordern eine Prüfung. Browserdaten bei ausstehenden Einträgen nicht löschen.
- Behandlungen, Aufgaben und andere Online-Eingaben benötigen weiterhin eine Verbindung. Eine lokale Kopie kann veraltet sein.

## Praxistest

Im Betrieb online das Dashboard laden, den Datenstatus öffnen und das Datum der Kopie prüfen. Flugmodus aktivieren und die Anzeige „Offline“ kontrollieren. Nach dem Ausschalten des Flugmodus sollte der Abgleich automatisch starten. Bei Bedarf „Erneut abgleichen“ wählen.

## Ausblick auf 3.5.22

Eingaben bei Netzfehlern im geöffneten Formular erhalten, doppelte Speicheraktionen verhindern und Rückmeldungen zum Speichern vereinheitlichen.
