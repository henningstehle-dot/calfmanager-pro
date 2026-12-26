# CalfManager Pro 3.6.12

## Installation auf 3.6.11

1. Sicherung kontrollieren. In Supabase im SQL Editor die vollständige Datei supabase/migration_3_6_12.sql einmal ausführen. Die letzte Abfrage muss für testphase und inhaber_trigger jeweils true zeigen. Die Migration erstellt zwei Trigger und eine private Tabelle mit Zeilenschutz. Bei einem Fehler die Veröffentlichung anhalten.
2. Inhalt des Ordners calfmanager-pro-main in den bisherigen Projektordner übernehmen. Keine Zugangsdaten hochladen. Änderungen in GitHub Desktop prüfen, committen und mit Push origin übertragen. Nach dem Build die App neu öffnen. Edge Functions, JWT und Zeitpläne bleiben unverändert.
3. Bestehenden Betrieb prüfen. Er erhält keine neue Frist. Im separaten Testprojekt einen neuen Betrieb mit Name, Straße, fünfstelliger PLZ, Ort und Inhaber anlegen. Dashboard und Einstellungen → Vertrag & Rechnungen müssen 30 Tage zeigen. Nach Änderung des Ortes muss das Enddatum gleich bleiben.
4. Als Admin im Testprojekt eine Verlängerung mit Begründung und späterem Enddatum prüfen. Eine reine Sonderfreigabe verändert die Testdauer nicht. Bei abgelaufenem Test ohne Freigabe zeigt die Verwaltung Lesen und Export als Vorschau. Die App sperrt keine Schreibzugriffe.

## Grenzen

Die Frist beginnt ab der Migration bei der ersten vollständigen Einrichtung eines neuen Betriebs. 30 Tage entsprechen 720 Stunden. Angefangene Resttage zählen aufgerundet. Die Anzeige aktualisiert sich bei Rückkehr in die App und alle fünf Minuten bei sichtbarem Fenster. Offline wird keine Frist geschätzt. Die Vorschau betrifft nur die Abo-Regel. Bestehende Sicherheitsregeln bleiben wirksam.

Kein Kundenversand, kein Einzug, keine Vertragsbuchung. Vor Anbindung eines Abrechners ist der kontrollierte Übergang von der internen Quelle trial3612 zum Anbieter umzusetzen. Preise und Bestandsregeln bleiben offen. Bei Problemen Webversion auf 3.6.11 zurückstellen. Das stoppt die Datenbanktrigger nicht. Zum Pausieren neuer Teststarts beide Trigger cm_setup3612 auf public.farms und cm_owner3612 auf public.farm_members deaktivieren. Keine Vertragsdaten löschen.
