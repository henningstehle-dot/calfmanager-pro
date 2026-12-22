# CalfManager Pro 3.6.5 · Finanzen

## Installation ab 3.6.4

1. Im vorhandenen Administrator-Dashboard unter Systemstatus → Persönliche Admin-Rechte die bisherigen Finanzberechtigungen kontrollieren. Diese Rolle berechtigt ab 3.6.5 zusätzlich zum Lesen der Finanzübersicht und ungeklärter Belegreferenzen. Für rein fachliche Betreuung genügt Betriebsbetreuung. Es erfolgt keine automatische Zuordnung oder Änderung von Konten.
2. Im Supabase-Projekt Sicherungsstand prüfen. Ausschließlich supabase/migration_3_6_5.sql im SQL Editor ausführen. Die Datei enthält eine Transaktion, setzt die vorherige Migration 3.6.4 voraus und ist wiederholbar. Bei einem Fehler anhalten.
3. In einer neuen Abfrage die Berechtigungen überprüfen

```sql
select to_regprocedure('public.cm_finance_365(jsonb)') is not null as bereit,
has_function_privilege('authenticated','public.cm_finance_365(jsonb)','EXECUTE') as angemeldet,
has_function_privilege('anon','public.cm_finance_365(jsonb)','EXECUTE') as gast,
has_function_privilege('authenticated','cm365.receive(jsonb)','EXECUTE') as import_durch_app;
```

Erwartet werden true, true, false, false. Zusätzlich prüft die Lesefunktion den zweiten Faktor und die Finanz- oder Plattformadminrolle.

4. Danach den Inhalt des entpackten Ordners calfmanager-pro-main einschließlich .github ins vorhandene GitHub-Projekt übernehmen. Lokale .git und eigene Einstellungen behalten. In GitHub Desktop Änderungen prüfen, Commit erstellen und Push origin anklicken. Nach erfolgreicher Veröffentlichung die App online aktualisieren. Keine neue Edge Function oder STRATO-Änderung.

## Erste Kontrolle

Im Administrator-Dashboard den Reiter Finanzen öffnen. Für reine Finanzzugänge befindet sich die Übersicht unter Administration → Finanzen. Beide Quellen zeigen zunächst „Nicht verbunden“. Ein Strich bedeutet, dass kein Betrag vorliegt. Es sind keine Beispielbuchungen installiert. Die Testdaten befinden sich nur in den Tests.

Monat, Jahr und freie Auswahl verwenden einschließlich des ersten und letzten Tages die Berliner Zeit. Geöffnete Übersichten fragen die Datenbank alle zwei Minuten und bei Rückkehr zum Tab erneut ab. Das löst keinen Bankabruf aus.

## Berechnung

- Einnahmen sind gebuchte Zahlungseingänge abzüglich Erstattungen und Rücklastschriften.
- Ausgaben sind zugeordnete Betriebsausgaben zuzüglich Zahlungsgebühren. Der Saldo ist die Differenz aus Einnahmen und Ausgaben.
- Offene Forderungen sind heutige Restbeträge der im gewählten Zeitraum ausgestellten Rechnungen, einschließlich nach Rücklastschrift wieder offener Beträge. Sie sind keine historische Stichtagsbilanz.
- Der Abo-Ausblick summiert nur tatsächlich geplante Zahlungstermine ab heute innerhalb der Auswahl. Interne Tarifentwürfe und Zahlungswünsche werden nicht hochgerechnet.
- Unklare Bewegungen bleiben außerhalb des Saldos. Die neuesten 100 Referenzen im Zeitraum werden zur Klärung in der Buchhaltung angezeigt.
- Ein älterer Stand als 24 Stunden, Abgleichfehler sowie fehlende Zeitabschnitte werden gekennzeichnet. Bei teilweiser Abdeckung gilt die Anzeige nur für den verfügbaren Ausschnitt.

## Übergabe an einen späteren Anbieteradapter

Die private Funktion cm365.receive(jsonb) ist nur für die spätere serverseitige Anbindung vorbereitet. Sie hat keinen öffentlichen Endpunkt und keinen Ausführungszugriff für App-Konten. Aktuell gibt es weder Webhook noch Zeitplan zur Übernahme echter Daten. Keine Bankzugänge oder Schlüssel im Frontend eintragen.

Je Quelle wird ein vollständiger Datenstand übertragen. Benötigt werden source (books oder billing), provider, positive fortlaufende revision, complete, product (CalfManager Pro), currency (EUR), from, to, count und items. Jedes Element hat eine eindeutige technische ref, product, currency, kind, day im Format JJJJ-MM-TT sowie positive ganze cents. Keine Namen, Kontonummern, Mandate oder Freitexte in Referenzen verwenden.

- books liefert nur gebuchte Geldbewegungen mit booked=true. Die Typen sind receipt, expense, refund, return, fee, unclear. Ohne bestätigtes matched=true bleibt der Posten ungeklärt. Der Adapter muss Sammelzahlungen auflösen, Gebühren genau einmal ausweisen und Doppelimporte über stabile IDs verhindern.
- billing liefert due für offene Restbeträge mit Rechnungsdatum und planned je künftig tatsächlich erwarteter Abozahlung mit Fälligkeitsdatum. Bereits als Forderung erfasste Termine nicht nochmals prognostizieren. Der Anbieter muss wirksame Vertragsenden berücksichtigen.
- Wiederholte oder ältere Revisionen ersetzen keinen Stand. Doppelte Referenzen brechen die Transaktion ab. Ein vollständiger neuer Stand ersetzt alle bisherigen Positionen derselben Quelle. Vor der Übernahme im Adapter Vollständigkeit, Pagination, Zuordnungen und Summen validieren. Fehler nach Rollback über eine gesonderte Meldung mit complete=false und neuer Revision kennzeichnen. Produktivfreigabe erst nach Tests gegen den konkreten Anbieter.
- Schema cm365 vor der ersten echten Übernahme in die externe Sicherung aufnehmen. Die bisherige interne Betriebssicherung umfasst es nicht. Zur Deaktivierung lässt sich der neue Lesezugriff mit REVOKE EXECUTE ON FUNCTION public.cm_finance_365(jsonb) FROM authenticated entziehen.

## Lokale Prüfungen

npm test, npm run build und node admin-tests/check365.mjs mit PGlite 0.6.3. Tests mit Chromium und playwright-core über tests/browser.mjs mit CM_FINANCE_ONLY=1. Für tests/check365.mjs wird CALFMANAGER_PREVIOUS_ZIP mit dem Pfad zu 3.6.4 benötigt. Kein Live-Banktest.
