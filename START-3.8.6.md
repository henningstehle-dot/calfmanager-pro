# CalfManager Pro 3.8.6

Den Inhalt von calfmanager-pro-main in den bestehenden Projektordner übernehmen. Lokale Konfiguration und .git behalten. In GitHub Desktop Änderungen prüfen, committen und pushen. Nach dem Build die App online öffnen und Version 3.8.6 prüfen. Keine neue SQL-Migration. Für das Abtränken bleibt weaning_346 zuständig.

## Praxistest im Testbetrieb

1. Fütterung → Abtränken. Einzelne Iglus und ganze Gruppen markieren. Bei aufgeklappter Gruppe einzelne Kälber abwählen. Weiter öffnet die Vorschau. Die Tiere und Kurven prüfen und erst dann starten.
2. Nach der Aktualisierung die roten Pfeile an den Iglus und Gruppen mit laufenden Plänen prüfen. Auch ein einzelnes betroffenes Tier reicht für den Pfeil am Gruppenkopf. Aufklappen zeigt die Tiere. Abgeschlossene Pläne tragen keinen Pfeil mehr.
3. Über Fütterung → Abtränken → Auswahl → Weiter lassen sich laufende Pläne beim jeweiligen Tier abbrechen. Die bisherige Bestätigung bleibt erhalten.
4. Im Stall sind Umstallen und Abgang verfügbar. In Kälber die Ohrmarke antippen, um das Profil zu bearbeiten. Die Historie bleibt verfügbar. Über das Dashboard sind die Gesundheitsgruppen weiterhin erreichbar.
5. Die bisherigen unteren Navigationskacheln des Dashboards entfallen. Auf dem Smartphone ist das Team über Betrieb → Benutzer & Rechte erreichbar. Lange Listen können weiterhin gescrollt werden.

Sondertest in der lokalen Browser-Testumgebung mit CM_FEED_ONLY=1 node tests/browser.mjs. Testdaten ersetzen keine Prüfung mit dem eigenen Testbetrieb.
