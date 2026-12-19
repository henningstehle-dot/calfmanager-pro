# CalfManager Pro 3.5.27

## Installation ab 3.5.26 und 3.5.26 Tablet

Den entpackten Projektinhalt einschließlich .github in das vorhandene GitHub-Projekt übernehmen. Lokale .git und eigene Einstellungen behalten. In GitHub Desktop Änderungen prüfen, Commit und Push ausführen. Nach erfolgreicher Veröffentlichung offene Eingaben speichern, Synchronisierung abwarten und das angebotene Update bestätigen.

Keine SQL-Skripte, Edge Functions oder STRATO-Änderungen erforderlich.

## Betriebsauswahl und Datenqualität

- Das Zweigsymbol bei „Aktueller Betrieb“ entfällt. Der Betriebsname nutzt den frei gewordenen Platz. Die transparente Statusanzeige bleibt erhalten.
- In der Kälberliste erscheint „Daten prüfen“ nur bei Auffälligkeiten in den online geladenen Daten des gewählten Betriebs, einschließlich Archiv. Die Zahl zählt betroffene Kälber und nicht zugeordnete Ereignisse. Eine Ohrmarke in der Übersicht öffnet das zugehörige Profil.
- Geprüft werden doppelte oder fehlende Ohrmarken, fehlendes Geschlecht, ungültige oder zukünftige Geburtsdaten, Geburtsgewichte außerhalb des bisherigen Eingabebereichs und nicht auffindbare Boxen aktiver Kälber. Ein nicht angegebenes Geburtsgewicht oder eine bewusst leere Boxenzuordnung sind zulässig.
- Leerzeichen und Großschreibung werden beim Ohrmarkenvergleich ignoriert. In einem anderen Betrieb darf dieselbe Nummer vorkommen.
- Die Prüfung ändert oder löscht keine Datensätze. Bei unvollständig geladenen Daten kann eine Verknüpfung fehlen, obwohl sie in der Datenbank vorhanden ist. Hinweise bitte vor einer Änderung prüfen.
- Der Bestandsabruf prüft die Betriebskennung der Kälber, Ereignisse und Boxen. Die Prüfung in der App ersetzt weder Datenbankrechte noch eine serverseitige Eindeutigkeitsregel bei gleichzeitigen Eingaben.
- Beim Speichern der Gesundheitsampel oder der Profildaten ist „Schließen“ vorübergehend deaktiviert.

## Nächste Version 3.5.28

Geplant sind Tests mit größeren Testbeständen, parallelen Nutzern und langsamer Verbindung. Ladezeiten und Datenabrufe sollen gemessen und Engpässe gezielt behoben werden.
