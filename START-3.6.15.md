# CalfManager Pro 3.6.15

## Update von 3.6.14

1. Sicherung kontrollieren. In einem ruhigen Betriebszeitraum supabase/migration_3_6_15.sql in Supabase vollständig ausführen. Die Indizes können Schreibvorgänge kurz aufhalten. Bei einem Sperrzeitfehler die Transaktion zurückrollen und später wiederholen. Die letzte Abfrage muss zeilenschutz, zugang und indizes jeweils mit true beantworten. Diese Prüfung betrifft die fünf genannten Tabellen, die Ausführungsrechte der drei Portal- und Finanzfunktionen und vier Indizes.
2. Inhalt von calfmanager-pro-main in den bisherigen Projektordner übernehmen. Keine Zugangsdaten oder Datenbankarchive hochladen. Änderungen mit GitHub Desktop prüfen, committen und mit Push origin übertragen. Unter Actions Build und Veröffentlichung kontrollieren. JWT, Edge Functions und Zeitpläne bleiben unverändert.
3. Als Finanzadmin den Zeitraum wechseln. Beim Verlassen des Tabs werden Finanzwerte ausgeblendet und bei Rückkehr neu geladen. Mehrere schnelle Änderungen werden zusammengefasst. Bei Netzwerkverlust wird der Finanzbereich ausgeblendet. In einem Testbetrieb nach Entzug der Inhaberrolle das Kundenportal prüfen. Die Anzeige wird bei erkannter Ablehnung entfernt. Die Prüfung erfolgt bei Rückkehr oder alle zwei Minuten im sichtbaren Tab mit Verbindung. Bereits angezeigte Angaben können bis dahin sichtbar bleiben.
4. Bei Bedarf die Webversion auf 3.6.14 zurückstellen. Zugriffsrechte nicht pauschal wieder öffnen.

## Optionales externes Teilbackup

Für das App-Update ist dieser Schritt nicht erforderlich. Es läuft keine automatische externe Sicherung. scripts/backup3615.mjs ist ein lokales Werkzeug für Node.js mit pg_dump und pg_restore im Suchpfad. Nur auf einem vertrauenswürdigen Rechner mit geschütztem, verschlüsseltem Ziel außerhalb des Projekts verwenden. Die Archivdatei selbst ist nicht verschlüsselt.

Vorab einen lokalen libpq-Dienst mit der richtigen Datenbank, TLS-Zertifikatsprüfung und Lesezugriff auf alle benötigten Daten konfigurieren. Zugangsdaten über die lokale Passwortdatei bereitstellen. Beispiel für PowerShell nach Einrichtung des Dienstes und des Zielordners

```powershell
$env:PGSERVICE = "calfmanager_backup"
node .\scripts\backup3615.mjs "E:\CalfManager-Sicherung"
```

Enthalten sind public und cm362 bis cm366. Auth-Konten, Storage-Dateien, Secrets, die interne Sicherungshistorie, Rollen und Berechtigungen sowie Supabase-Einstellungen sind nicht Bestandteil dieser Teilkopie. Der Inhalt kann sensible Daten enthalten. Kein Einchecken in GitHub.

Das Werkzeug prüft das Archivverzeichnis auf sieben Tabellen. Das ersetzt keine Wiederherstellungsprobe. Vor einer Freigabe in einer isolierten kompatiblen Testumgebung mit den benötigten Abhängigkeiten, Berechtigungen und Benutzerreferenzen wiederherstellen und Bestandszahlen, Zuordnungen und Zugriffe kontrollieren. Keine Wiederherstellung über den laufenden Betrieb. Lokal wurden nur simulierte Programmaufrufe geprüft.
