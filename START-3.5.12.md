# CalfManager Pro 3.5.12

Basis ist die freigegebene 3.5.11 mit dem Login-Update. Bei bereits eingerichtetem Not-Aus keine SQL-Datei ausführen und keinen Auth Hook ändern. Auch die älteren Installationsanleitungen sind für dieses Update nicht erforderlich.

## GitHub Desktop
1. Im vorhandenen Projekt zuerst den aktuellen Stand sichern und gegebenenfalls neuere eigene Änderungen vergleichen.
2. ZIP entpacken. Den Inhalt von calfmanager-pro-main in den bestehenden Projektordner kopieren und die enthaltenen Dateien ersetzen. Der bisherige .git-Ordner bleibt erhalten.
3. In GitHub Desktop Änderungen prüfen, Commit to main, Push origin. Nach erfolgreichem Deploy die App auf allen Geräten einmal schließen und neu öffnen. Die Version 3.5.11 zeigt noch keinen Updatehinweis an.
4. Mobil und am Computer das Anmeldevideo prüfen, anmelden und auf die Versionsnummer tippen. Bei abweichendem Stand die App vollständig schließen und erneut öffnen.

## Bedienung
Ab 3.5.12 prüft die installierte Web-App beim Start, bei Rückkehr in den Vordergrund und bei aktiver Nutzung alle 30 Minuten auf Updates. Nach „Später“ lässt sich das Update über die Versionsnummer erneut aufrufen. Vor einem Update speichern. Es gibt keine automatische Sicherung von Entwürfen. Die App fragt vor dem Neuladen nach und blockiert die manuelle Aktualisierung bei fehlender Verbindung, laufender Synchronisierung oder gemeldeten ausstehenden Änderungen. Andere geöffnete Fenster werden nicht erzwungen neu geladen.

Der Schriftzug ist wieder vollständig. Die Videosteuerung entfällt bis 600 px Breite sowie auf flachen Touchscreens im Querformat bis 500 px Höhe. Das Video bleibt unverändert. Die allgemeine Aktualisieren-Schaltfläche und der Untertitel im Admin-Dashboard entfallen. Die regionale Ansicht und der Live Showcase bleiben bestehen.

## Planung 3.5.14 – Administrator-Dashboard
Einmalige E-Mail an den Plattformadministrator bei erfolgreicher Erstregistrierung eines neuen Kontos. Serverseitig auslösen, Empfänger geschützt konfigurieren, Wiederholungen anhand der Nutzer-ID verhindern. Keine zusätzliche Nachricht bei Login, erneuter Bestätigung oder Betriebsbeitritt eines bestehenden Kontos. Vor Umsetzung klären, wie unbestätigte und eingeladene Konten zählen. Keine Push-Nachrichten. Fachliche Erweiterungen pausieren.
