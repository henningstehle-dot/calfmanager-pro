# CalfManager Pro 3.5.22

## Installation ab 3.5.21

Den entpackten Projektinhalt einschließlich .github in das vorhandene GitHub-Projekt übernehmen. Lokale .git und eigene Einstellungen behalten. In GitHub Desktop Änderungen prüfen, Commit und Push ausführen. Nach der Veröffentlichung offene Eingaben speichern, Synchronisierung abwarten und die App aktualisieren.

Keine SQL-Skripte, Edge Functions oder STRATO-Änderungen erforderlich.

## Eingabesicherheit

Beim Speichern von Kälbern, Aufgaben, Aufgabenvorlagen, Gesundheitseinträgen, Behandlungsplänen und -vorlagen sowie Betriebsdaten und Kontoeinstellungen schützt die App das Formular vor Änderungen und mehrfachem Absenden. Eine Anzeige informiert über den laufenden Vorgang. Auf schmalen Bildschirmen sind die primären Formularaktionen leichter zu treffen.

Fehlt die Verbindung beim Absenden, bleibt das Formular mit den Eingaben geöffnet. Sobald die Verbindung zurück ist, erneut speichern. Wenn nach dem Absenden keine Bestätigung zurückkommt, zuerst prüfen, ob der Datensatz bereits vorhanden ist. Die Sperre verhindert keine erneute manuelle Anlage nach einem abgeschlossenen Versuch.

Die Eingaben werden nicht als dauerhafte Offline-Entwürfe gespeichert. Bei einem Fehler das Formular geöffnet lassen und die Seite nicht neu laden.

## Kurzer Praxistest ohne neuen Datensatz

In der Kälberliste „Kalb anlegen“ öffnen, eine freie Ohrmarke eingeben und den Flugmodus einschalten. Speichern antippen. Den Offline-Hinweis und die Ohrmarke prüfen. Flugmodus ausschalten und den Test mit „Abbrechen“ und „Verwerfen“ beenden.

## Ausblick auf 3.5.23

Zurück zur vorherigen Listenposition nach dem Schließen des Kälberprofils, Suchbegriff und Filter beim Zurückkehren erhalten und aktive Filter leichter zurücksetzen.
