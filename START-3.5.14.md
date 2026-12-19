# CalfManager Pro 3.5.14

Vollständiger Quellstand auf Grundlage des ausgelieferten Pakets 3.5.13. Die Videos im Anmeldefilm sind durchgehend bewegte Aufnahmen. Das Foto im Stroh entfällt. Stattdessen ist die vorhandene Gruppe am offenen Unterstand länger zu sehen. Bei fehlender Verbindung oder blockierter Wiedergabe dient das bisherige Poster als Ersatz außerhalb des Films.

## 1. Dashboard

1. Im richtigen Supabase-Projekt als postgres im SQL Editor zuerst prüfen, ob 3.5.13 installiert ist.

```sql
select to_regprocedure('public.sync_report_3513()') is not null as protokoll_vorhanden;
```

2. Nur bei false die enthaltene supabase/migration_3_5_13.sql ausführen. Anschließend supabase/migration_3_5_14.sql vollständig ausführen. Keine weiteren alten Migrationen oder Auth Hooks ändern.
3. Den Inhalt von calfmanager-pro-main in das bestehende GitHub-Desktop-Projekt kopieren. Eigene zwischenzeitliche Änderungen abgleichen. Vorhandene Ordner zusammenführen. .git und lokale Einstellungen behalten. Commit to main, Push origin. Nach erfolgreicher Veröffentlichung einmal online aktualisieren.
4. Im Systemstatus die Versionsverteilung prüfen. Erst nach Einrichtung von Schritt 2 ist der Versand verfügbar. Die Kälberverwaltung bleibt unabhängig vom Versand.

Die Geräteanzeige zählt pro aktivem Konto die letzte gemeldete Geräteklasse, keine einzelnen physischen Geräte. Die durchschnittliche Nutzung ist die Summe erfasster Minuten geteilt durch aktive Nutzer der letzten 30 UTC-Kalendertage. Das Feld Bestandsabgleich zeigt die letzte beim Server eingegangene Erfolgsmeldung für Bestand, Ereignisse und Team nach dem lokalen Speichern, über die Betriebe eines Kontos hinweg. Ab Version 3.5.14 wird diese Meldung höchstens einmal pro Minute je laufender App und unveränderter Betriebsauswahl gesendet. Ein Strich bedeutet fehlende Meldung. Tariflimits und Netzwerkverbrauch sind nicht live angebunden.

## 2. Registrierungs-E-Mail

Verwendet Resend separat vom bisherigen Supabase-Loginmailversand. Nur einen eigenen, möglichst auf Versand und Absenderdomain beschränkten Resend-Schlüssel verwenden. Eine verifizierte Absenderadresse ist nötig. Vorherigen Einladungsversand unverändert lassen. Keine Schlüssel in GitHub, SQL-Text, Chat oder Screenshots einfügen.

1. Im Supabase-Projekt die Erweiterungen pg_cron und pg_net aktivieren, sofern noch nicht vorhanden. Vault muss verfügbar sein.
2. In Supabase Vault drei Secrets mit exakt diesen Namen anlegen. Die Werte jeweils ohne zusätzliche Anführungszeichen direkt in Vault eingeben.

| Name | Inhalt |
|---|---|
| cm_resend_key | Resend API-Key für den Versand |
| cm_from | E-Mail-Adresse der verifizierten Absenderdomain |
| cm_admin | Eigene bestätigte Login-E-Mail des CalfManager-Plattformadministrators |

3. Die Datei supabase/mail_3_5_14.sql als postgres ausführen. Sie prüft die Konfiguration, startet einen Job alle zwei Minuten und setzt beim ersten erfolgreichen Einrichten den Startzeitpunkt. Ein erneuter Lauf setzt den Startzeitpunkt nicht zurück. Der Job prüft alle zwei Minuten die Empfängerberechtigung. Bei fehlerhafter Einrichtung die Vault-Werte kontrollieren.
4. Ein neues Testkonto registrieren und die E-Mail bestätigen. Eingang nach einigen Minuten prüfen. Im Systemstatus erscheint nach der nächsten Auswertung die Annahme durch den Anbieter. Das ist keine Garantie für die Zustellung im Posteingang. Erneut anmelden und auf doppelte E-Mails prüfen.

Die Meldung enthält den Zeitpunkt der Registrierung und einen Hinweis auf die Nutzerverwaltung. Sie enthält weder Namen noch Hofdaten. Neue bestätigte Konten einschließlich neuer Konten über Einladungen werden ab Einrichtung berücksichtigt. Bestehende Konten, bloße Anmeldungen, reine Betriebsbeitritte und unbestätigte Registrierungen lösen keine Nachricht aus. Derselbe Nutzer wird per Konto-ID dedupliziert. Bei ausbleibender Bestätigung durch den Anbieter gibt es bis zu fünf Versuche mit identischem Idempotenzschlüssel in einem Zeitfenster unter 22 Stunden. In der Warteschlange bleiben Konto-ID und Versandstatus bis zur Kontolöschung gespeichert. Das bestehende Login-System und der Not-Aus bleiben unverändert.

Zeitplan bei Bedarf im SQL Editor stoppen:

```sql
select cron.unschedule('cm-registration-3514');
```

Bereits an den Anbieter übermittelte Nachrichten lassen sich dadurch nicht zurückholen. Ein erneutes Einrichten kann aufgelaufene Registrierungen nachmelden.

## Tests

Produktionsbuild mit Testkonfiguration, Unit-Tests, lokaler Browser und SQL-Test mit nachgebildeten Auth-, Cron-, Vault- und HTTP-Diensten. Keine Live-Verbindung zu Supabase oder zum Mailanbieter. Nach der Einrichtung im Zielprojekt selbst prüfen.

Referenzen: https://resend.com/docs/dashboard/emails/idempotency-keys und https://supabase.com/docs/guides/database/extensions/pg_net
