# CalfManager Pro 3.5.15

## Reihenfolge

1. Bisherige Version und Datenbank sichern. ZIP außerhalb des GitHub-Ordners entpacken. Den Inhalt von calfmanager-pro-main einschließlich .github ins vorhandene Repository übernehmen. .git und lokale Einstellungen behalten. Mit GitHub Desktop Änderungen prüfen, Commit und Push auf den bisherigen Veröffentlichungszweig. Keine Zugangsdaten einchecken.
2. Veröffentlichung abwarten, App aktualisieren und 3.5.15 prüfen. Die neuen Datenbankfunktionen sind bis Schritt 3 noch nicht verfügbar.
3. Im SQL Editor des bestehenden Supabase-Projekts ausschließlich supabase/migration_3_5_15.sql einmal ausführen. Voraussetzung ist der bestehende Not-Aus mit cm_guard_3511 als Data-API-Prüfung. Bei einer Fehlermeldung abbrechen und diese prüfen. Die Migration läuft als Transaktion. Frühere Anleitungen und SQL-Dateien sind historisch. Keine Mail-Skripte ausführen oder Edge Functions neu veröffentlichen. Die STRATO-Fassung des Mailversands liegt im Paket.
4. Im Profil die Geräteliste öffnen. Unter Administration → Systemstatus eine Wartung für später planen und wieder aufheben. Einen aktiven Zeitraum erst außerhalb der Arbeitszeiten mit einem Testkonto prüfen. Offene Eingaben vorher speichern.
5. Optional erst nach Aktualisierung aller Admin-Geräte im Admin-Profil die Zwei-Faktor-Anmeldung einrichten. Zugriff auf den Supabase-Projektaccount und Wiederherstellung der Authenticator-App vorab sichern. QR-Code vertraulich behandeln. In einem zweiten Browser die Anmeldung mit aktuellem sechsstelligen Code prüfen, erste Sitzung offen lassen. Bei Geräteverlust kann die Projektverwaltung den Faktor über die Supabase-Benutzerverwaltung zurücksetzen.

## Grenzen

- Wartung pausiert gewöhnliche Data-API-Anfragen für höchstens 24 Stunden. Die Oberfläche prüft regelmäßig im Vordergrund. Nach Ende „Erneut versuchen“ wählen. Not-Aus bleibt separat.
- Die Prüfung des zweiten Faktors gilt für Plattform-Admins mit bestätigtem TOTP-Faktor an der Data API. Auth, separat aufgerufene Edge Functions mit privilegierten Schlüsseln, Storage, Realtime und lokale Offline-Kopien sind von diesem Datenbankfilter nicht generell abgedeckt. Kein vollständiger Systemstopp.
- Gerätetypen werden geschätzt. Sitzungen mit Beginn in den letzten 30 Tagen werden beim App-Start bzw. Profilaufruf erfasst. Ältere Einträge werden beim nächsten Abruf des Kontos entfernt. Abmelden anderer Sitzungen verhindert die Erneuerung. Bereits ausgestellte Tokens können bis zum Ablauf weiter gelten.
- Lokal mit simulierter Auth-Datenbank geprüft. Live-Test erforderlich. Offline ist das Anmeldevideo nicht verfügbar.

## Späterer Umzug

GitHub Desktop bleibt für die Entwicklung. GitHub Pages bleibt vorerst aktiv. Später einen getrennten Testbetrieb mit eigenem Supabase-Projekt vorbereiten. Nach Freigabe per GitHub Actions die gebaute Web-App aus dist über SFTP zu STRATO übertragen. Vorher SFTP-Zugang, Serverfingerabdruck, Zielordner, HTTPS, Basispfad, PWA und Auth-Weiterleitungen sowie Rückkehr zur vorherigen Version prüfen. Zugangsdaten als geschützte Secrets hinterlegen. Keine Datenbankkopie im Webspace. Automatische STRATO-Veröffentlichung ist noch nicht aktiviert.
