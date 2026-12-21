# CalfManager Pro 3.6.2 · Administration

Ausgangsversion ist 3.6.0. Der Simulator aus 3.6.1-Test ist nicht enthalten. Die Migration ändert keine Betriebe, Mitgliedschaften, Tarife, Zugriffsfristen, Zahlungsdaten oder bestehenden Administratoren.

## Installation

1. Im richtigen Supabase-Projekt den Stand der Sicherung kontrollieren. Nur supabase/migration_3_6_2.sql einmal im SQL Editor ausführen. Die Datei enthält eine Transaktion und lässt sich erneut ausführen. Sie setzt die bisherige Systemprüfung und Zugangskontrolle voraus. Bei einer Fehlermeldung anhalten. Keine älteren Migrationen nachholen, ohne die Ursache zu prüfen.
2. Nach Erfolg in einer neuen Abfrage prüfen

```sql
select to_regprocedure('public.cm_admin_362(jsonb)') is not null as bereit,
       has_function_privilege('authenticated','public.cm_admin_362(jsonb)','EXECUTE') as angemeldet,
       has_function_privilege('anon','public.cm_admin_362(jsonb)','EXECUTE') as gast;
```

Erwartet werden true, true, false. Ohne die Migration bleibt die neue Verwaltung inaktiv.

3. Den Inhalt von calfmanager-pro-main einschließlich .github in das vorhandene GitHub-Projekt übernehmen. Lokale .git und Konfiguration behalten. In GitHub Desktop Änderungen prüfen, Commit erstellen und Push origin anklicken. Nach erfolgreicher Veröffentlichung die App online aktualisieren. Keine neue Edge Function und keine STRATO-Änderung erforderlich.
4. Bei einem Frontendproblem den vorherigen Commit wiederherstellen. Die zusätzliche Datenbankfunktion bleibt dann erreichbar. Um sie separat stillzulegen, als Datenbankadministrator REVOKE EXECUTE ON FUNCTION public.cm_admin_362(jsonb) FROM authenticated ausführen. Die Einträge bleiben erhalten.

## Persönliche Konten

Henning behält die bestehenden Plattformrechte. Nikolas meldet sich mit seinem eigenen bestätigten Konto an und richtet unter Mein Konto den zweiten Faktor ein. Keine Zugangsdaten teilen. Unter Systemstatus → Persönliche Admin-Rechte das Konto über Name und E-Mail auswählen. Betriebsbetreuung und Technik sind kombinierbar. Finanzen ist vorerst nur vorgemerkt. Begründung eingeben und bestätigen. Die Auswahl ersetzt die bisherigen Zusatzrechte. Ohne Haken werden sie entzogen. Bestehende Plattformadmins bleiben Volladmins und erscheinen nicht als eingeschränkte Konten.

Nach einer Änderung neu anmelden. Berechtigungen werden bei jedem Zugriff auf die neue Funktion geprüft. Bereits geöffnete Daten können bis zur Aktualisierung sichtbar bleiben. Die eingeschränkte Administration erscheint oberhalb der normalen Ansicht, auch ohne eigenen Betrieb. Es ist keine Betriebsmitgliedschaft notwendig.

## Kurze Abnahme

- Als Plattformadmin in der Betriebsverwaltung einen Betrieb öffnen, eine interne Notiz und einen Supporthinweis anlegen. Den Hinweis auf dem Dashboard übernehmen, mit einer Lösung abschließen und in der Historie prüfen.
- Mit einem reinen Technikzugang prüfen, dass keine Betriebsnotizen oder Rollenverwaltung erscheinen. Als Mitarbeiter ohne Zusatzrechte darf keine Admin-Ansicht erscheinen.
- Die Betriebsbetreuung sieht die Namen aller Betriebe, interne Notizen und Supportvorgänge. Technik sieht Systemhinweise. Die neuen Rechte gewähren keinen Zugriff auf die eigentlichen Kälberdaten. Bereits vorhandene Betriebsrechte bleiben separat bestehen.
- Systemmeldungen werden bei Abruf aus der vorhandenen Systemprüfung übernommen. Ein geöffnetes Admin-Fenster aktualisiert sie ungefähr jede Minute. Nur die Systemprüfung gibt Entwarnung. Kurzzeitige Störungen zwischen Abrufen können fehlen.
- Die Ansicht zeigt behobene Hinweise 90 Tage, die letzten 200 Einträge pro Betrieb und die letzten 150 Admin-Aktionen. Notiztexte stehen nur in der Betriebsbetreuung. Keine Passwörter oder Bankdaten eintragen.

Die neuen Tabellen liegen im privaten Schema cm362. Sie gehören nicht automatisch zu der bisherigen internen Sicherung der Betriebstabellen. Vor dauerhafter Nutzung in die externe Sicherung aufnehmen. Der Test in admin-tests/check.mjs verwendet ein reduziertes PostgreSQL-Schema mit @electric-sql/pglite 0.6.3. Für Browserprüfungen gibt es die Modi CM_ADMIN_ONLY und CM_ROOT_ONLY in tests/browser.mjs.
