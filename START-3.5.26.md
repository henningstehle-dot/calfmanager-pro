# CalfManager Pro 3.5.26
 
Tablet-Korrektur für 3.5.26. Der Onlinestatus erscheint bei allen Bildschirmbreiten transparent. Bei bereits installierter 3.5.26 über die Versionsnummer nach Updates suchen. Die Versionsnummer bleibt gleich.

## Installation ab 3.5.25

Den entpackten Projektinhalt einschließlich .github in das vorhandene GitHub-Projekt übernehmen. Lokale .git und eigene Einstellungen behalten. In GitHub Desktop Änderungen prüfen, Commit und Push ausführen. Nach erfolgreicher Veröffentlichung offene Eingaben speichern, Synchronisierung abwarten und das angebotene Update bestätigen.

Keine SQL-Skripte, Edge Functions oder STRATO-Änderungen erforderlich.

## Updates prüfen

Ab 3.5.26 öffnet ein Tipp auf die Versionsnummer den Dialog „Was ist neu?“. „Nach Updates suchen“ startet die Prüfung. Ist eine neue Version verfügbar, kannst du sie bestätigen oder mit „Später“ verschieben. Auch eine verschobene Version ist über diesen Dialog erreichbar.

Die App sucht im Vordergrund alle 15 Minuten, bei erneuter Verbindung und bei der Rückkehr zur App nach Aktualisierungen. Bei häufigen Fensterwechseln liegen mindestens 60 Sekunden zwischen automatischen Prüfungen. Installation und Neuladen erfordern eine Bestätigung.

## Schutz der Eingaben

Vor der Bestätigung und direkt vor dem Neuladen prüft die App den Speicher- und Synchronisierungsstatus, markierte Formulare und geänderte Kälberprofile. Bei offenen Änderungen zuerst speichern oder bewusst verwerfen. Seit der Bestätigung hinzugekommene Eingaben verhindern das automatische Neuladen. Bei einer Aktualisierung aus einem zweiten Fenster wird ein Hinweis angezeigt.

Formulare werden nicht dauerhaft als Entwurf gespeichert. Browserdaten bei ausstehenden Einträgen nicht löschen.

## Qualitätssicherung

Die neue siebte Browserprüfung simuliert mit Testdaten einen Versionswechsel. Sie prüft die Offline-Meldung, den Schutz einer eingegebenen Ohrmarke, das Verschieben, den Abbruch, die Aktivierung und den anschließenden Offline-Start. Die Ergebnisse erscheinen im GitHub-Actions-Lauf.

## Vorgeschlagene nächsten Schritte

- 3.5.27 – Fehlerfälle und Konsistenz der Betriebsdaten prüfen.
- 3.5.28 – Leistung bei größeren Beständen und schwacher Verbindung testen.
- 3.5.29 – Freigabekandidat mit Praxistest und abschließenden Korrekturen.
- 3.6.0 – Stabile Freigabe nach erfolgreicher Prüfung.
