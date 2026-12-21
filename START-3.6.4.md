# CalfManager Pro 3.6.4 · Tarifentwürfe und Vertragsübersicht

## Installation ab 3.6.3

1. Im bestehenden Supabase-Projekt Sicherungsstand prüfen. Nur die Datei supabase/migration_3_6_4.sql im SQL Editor ausführen. Die Datei enthält eine Transaktion und kann erneut ausgeführt werden. Sie setzt 3.6.2 und 3.6.3 voraus. Bei einem Fehler anhalten.
2. In einer neuen Abfrage überprüfen

```sql
select to_regprocedure('public.cm_tariff_364(jsonb)') is not null as bereit,
has_function_privilege('authenticated','public.cm_tariff_364(jsonb)','EXECUTE') as angemeldet,
has_function_privilege('anon','public.cm_tariff_364(jsonb)','EXECUTE') as gast,
has_function_privilege('authenticated','cm364.snapshot(jsonb)','EXECUTE') as import_durch_app;
```

Erwartet werden true, true, false, false. Die öffentliche Funktion prüft zusätzlich Rolle und zweiten Faktor.

3. Danach den Inhalt des entpackten Ordners calfmanager-pro-main einschließlich .github ins bestehende GitHub-Projekt übernehmen. Lokale Einstellungen und .git behalten. In GitHub Desktop Änderungen prüfen, Commit erstellen und Push origin anklicken. Nach erfolgreicher Veröffentlichung die App online aktualisieren. Keine zusätzliche Edge Function oder STRATO-Änderung.

## Praxisprüfung

- Als Plattformadministrator nach Bestätigung des zweiten Faktors Systemstatus → Tarif & Preise öffnen. Für beide Zeiträume steht zunächst „Noch offen“. Keine Beispielpreise eingeben. Ein leerer Wert speichert keinen Preis. Null und negative Werte sind unzulässig. Beträge werden in Cent gespeichert. Die Jahresdifferenz entspricht zwölf Monatsbeträgen minus Jahresbetrag.
- Änderungen müssen begründet und bestätigt werden. Sie erscheinen im Änderungsprotokoll. Gleichzeitige Änderungen werden über eine Versionskennung erkannt. Der Entwurf bleibt intern und begründet keinen Vertrag.
- Bereits vergebene Finanzrechte erlauben jetzt das Lesen der Entwurfspreise. Vor dem Eintragen vertraulicher Preise unter Persönliche Admin-Rechte die Konten prüfen. Änderungen bleiben Plattformadmins vorbehalten. Betriebsbetreuung sieht Vertragsstatus ohne Zahlungsdaten, Technik allein erhält keinen Tarifzugriff. Auch mit der Finanzrolle allein sind keine Betriebs- oder Rechnungsdaten abrufbar.
- Im Dashboard führt jede Kennzahl zur entsprechenden Betriebsauswahl. Filter und Suche lassen sich kombinieren. Die Anzeige „Bestand“ richtet sich nach dem Einrichtungszeitpunkt von 3.6.3. Später erstellte Betriebe ohne Vertrag erscheinen unter „Ohne Abo“. Ein Zahlungswunsch aus dem Portal ändert diese Zuordnung nicht.
- Gelbes T steht für Test, grünes A für aktiv und rotes G für gekündigt oder beendet. Abgelaufene Tests und beendete Verträge tragen Klartext. Der rote Ring und „Zahlung offen“ zeigen eine bestätigte Zahlungsstörung auch bei Kündigung. Mehrfachzählung zwischen Kündigungen und Zahlungsproblemen ist beabsichtigt.

## Technische Grenzen

Der Vertragseingang cm364.snapshot ist eine private PostgreSQL-Funktion ohne Aufrufrecht für App-Benutzer. Noch kein Anbieter sendet Daten. Es gibt keinen externen Endpunkt, keine automatischen Einzüge, keine E-Rechnung und keine neue Mail. Der künftige serverseitige Adapter muss authentische vollständige Zustände mit monoton steigender Revision je Betrieb liefern. Bei einem technischen Fehler darf er keinen Ersatzzustand einspielen. Der Eingang ignoriert ältere und identische Revisionen. Erst paid mit bestätigtem settled hebt einen Zahlungsfehler auf.

Die Migration setzt keine Vertragsdaten, startet keine Testphase und greift nicht in Betriebsrechte ein. Die aktive Kundenansicht bleibt bei 3.6.3. Vor einer produktiven Anbieteranbindung müssen unter anderem Kundenansicht, Statusabgleich, Mahnregeln und Zugriffskontrolle integriert und geprüft werden.

Das private Schema cm364 ist noch nicht Teil der internen Betriebssicherung. Bei der externen Sicherung berücksichtigen. Zur Stilllegung des neuen Zugangs kann ein Datenbankadministrator REVOKE EXECUTE ON FUNCTION public.cm_tariff_364(jsonb) FROM authenticated ausführen. Gespeicherte Daten bleiben erhalten.

Lokale Prüfungen mit npm test, npm run build, node admin-tests/check364.mjs (PGlite 0.6.3) und CM_TARIFF_ONLY=1 bei tests/browser.mjs. Für tests/check364.mjs CALFMANAGER_PREVIOUS_ZIP auf das Originalarchiv 3.6.3 setzen.
