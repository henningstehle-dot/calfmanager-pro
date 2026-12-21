# CalfManager Pro 3.6.3 · Vertrag & Rechnungen

## Installation von 3.6.2 aus

1. Im bestehenden Supabase-Projekt Sicherungsstand kontrollieren. Nur supabase/migration_3_6_3.sql im SQL Editor ausführen. Die Datei enthält eine Transaktion. Bei Fehlern anhalten. Die Testversion 3.6.1 wird nicht benötigt.
2. Zur Kontrolle in einer neuen Abfrage ausführen

```sql
select to_regprocedure('public.cm_portal_363(jsonb)') is not null as bereit,
has_function_privilege('authenticated','public.cm_portal_363(jsonb)','EXECUTE') as angemeldet,
has_function_privilege('anon','public.cm_portal_363(jsonb)','EXECUTE') as gast;
```

Erwartet werden true, true, false. Die Funktion prüft zusätzlich die Betriebsrolle.

3. Danach den Inhalt des entpackten Ordners calfmanager-pro-main einschließlich .github ins vorhandene GitHub-Projekt übernehmen. Lokalen .git-Ordner und eigene Einstellungen erhalten. Änderungen in GitHub Desktop prüfen, Commit erstellen und Push origin anklicken. Nach erfolgreicher Veröffentlichung die App online aktualisieren. Keine neue Edge Function oder STRATO-Änderung erforderlich.

## Kurze Prüfung

- Als Betriebsinhaber unter Einstellungen → Betrieb & Nutzer → Vertrag & Rechnungen die Adresse übernehmen. Angaben prüfen und eine Rechnungs-E-Mail eintragen. Derzeit werden deutsche Adressen mit fünfstelliger Postleitzahl unterstützt.
- „Noch offen“, „Monatlich“ oder „Jährlich“ wählen. Nach jeder Änderung erneut bestätigen und speichern. Die Angabe ist unverbindlich. Weder Kosten noch Mandat, Vertrag oder Testzeit entstehen.
- Portal neu öffnen und die Daten kontrollieren. Das Entfernen betrifft nur die gespeicherten Rechnungsangaben und den Zahlungswunsch. Die Stalladresse bleibt erhalten.
- Als Mitarbeiter ist der Menüpunkt ausgeblendet. In der Betriebsverwaltung sehen Plattformadmin und Betriebsbetreuung nach Anmeldung mit zweitem Faktor nur den Bearbeitungsstand, das Datum und die Zuordnung zum Bestand. Die Betriebschronik verzeichnet die Aktion ohne Adressdaten.
- Bei gleichzeitigen Änderungen schützt ein Versionsvergleich vor dem Überschreiben des neueren Stands. Bei einem Konflikt eigene Eingaben vor dem Neuladen prüfen. Das Portal speichert nur online. Kein Offline-Entwurf.

## Abgrenzung und Betrieb

Der Einrichtungszeitpunkt der Migration grenzt den vorhandenen Bestand von später angelegten Betrieben ab. Die geplanten 30 Tage sind nur als Konfiguration hinterlegt. Kein Betrieb wird zeitlich eingeschränkt. Es gibt keinen Bankdatenabruf, keine Rechnungserstellung und keinen Bezahlvorgang. Der Rechnungsbereich ist daher leer.

Das private Schema cm363 ist nicht Teil der bisherigen internen Sicherung der Betriebstabellen. Für die externe Sicherung berücksichtigen. Zur Deaktivierung lässt sich der Zugriff mit REVOKE EXECUTE ON FUNCTION public.cm_portal_363(jsonb) FROM authenticated entziehen. Ein reines Frontend-Rollback entfernt gespeicherte Angaben nicht.

Lokale Prüfungen im Projektstamm mit npm test, npm run build und node admin-tests/check363.mjs (PGlite 0.6.3). Für Chromium ergänzend CM_PORTAL_ONLY=1, CM_ROOT_ONLY=1 oder CM_ADMIN_ONLY=1 mit node tests/browser.mjs. tests/check363.mjs benötigt CALFMANAGER_PREVIOUS_ZIP mit dem Pfad zum Originalarchiv 3.6.2.
