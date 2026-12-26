# CalfManager Pro 3.6.13

## Update von 3.6.12

1. Sicherung kontrollieren. In Supabase im SQL Editor den gesamten Inhalt von supabase/migration_3_6_13.sql ausführen. Die letzte Abfrage muss für portal und anonym_gesperrt jeweils true zeigen. Die Abfrage prüft die Ausführungsrechte. Die Funktion prüft zusätzlich die Inhaberrolle für den gewählten Betrieb.
2. Inhalt von calfmanager-pro-main in den bisherigen Projektordner übernehmen, einschließlich tests. Keine privaten Konfigurationsdateien hochladen. Änderungen in GitHub Desktop prüfen, committen und mit Push origin übertragen. Unter Actions den erfolgreichen Abschluss von Build und Deployment prüfen. Keine Änderung an JWT, Edge Functions, Zeitplänen oder SMTP.
3. App neu öffnen und Version 3.6.13 prüfen. Als Inhaber unter Einstellungen → Vertrag & Rechnungen nachsehen. Ohne Abo steht dort „Kein Abo abgeschlossen“. Die Testphase muss keine Kündigung erfordern. Für Mitarbeiter darf der Menüpunkt nicht erscheinen.
4. Nur im Testsystem mit vorhandenem Testvertrag die Laufzeit, Zahlungsweise und die Vorschau unter „Kündigung prüfen“ vergleichen. Bei fehlendem oder veraltetem Abrechnungstermin wird kein Datum geschätzt. Bei bestätigter Kündigung werden Meldedatum und Vertragsende aus dem gespeicherten Vertragsstand angezeigt. Eine offene Zahlungsstörung bleibt sichtbar.

## Grenzen

Die neue Datenbankfunktion liest ausschließlich vorhandene Daten. Keine Anlage von Beispielverträgen. Der Zahlungswunsch im Adressformular ist unverbindlich. Die Vorschau übermittelt keine Kündigung. Die Anbindung für rechtswirksame Vertragsänderungen, Bestätigungsmails, Rechnungsabruf und SEPA steht aus. Keine Preise, Sperren oder Abbuchungen aktiviert.

Bei Problemen das Frontend auf die korrigierte Version 3.6.12 zurückstellen. Die zusätzliche Lesefunktion wird von der Vorversion nicht benötigt.
