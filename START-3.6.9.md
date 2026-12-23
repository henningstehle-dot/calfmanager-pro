# CalfManager Pro 3.6.9

## Installation ab 3.6.8

1. Sicherung prüfen. In Supabase im SQL Editor die vollständige Datei supabase/migration_3_6_9.sql ausführen. Die Migration ergänzt eine geschützte Tabelle im internen Schema cm364 und die Funktion cm_exception_369. Keine bestehenden Kunden- oder Abodaten werden umgestellt. Die neue Tabelle hat Row Level Security aktiviert.
2. In einer neuen Abfrage prüfen

```sql
select to_regprocedure('public.cm_exception_369(jsonb)') is not null as funktion,
       (select relrowsecurity from pg_class where oid=to_regclass('cm364.exceptions369')) as zeilenschutz;
```

Beide Werte sollten true sein. Bei einem Fehler zuerst die Meldung prüfen. Keine Änderung der Edge Functions notwendig.

3. Den Inhalt von calfmanager-pro-main in das lokale GitHub-Projekt übernehmen. Änderungen prüfen, committen und mit Push origin übertragen. Veröffentlichung abwarten und App erneut öffnen.
4. Mit zweitem Faktor als Plattformadministrator anmelden. Unter Betriebsverwaltung einen Betrieb öffnen. Die Sonderfreigabe sollte zunächst „Keine“ anzeigen. Zum Prüfen ist kein Speichern erforderlich.

## Bedienung

Nutzer nach Kontostatus filtern. Die Zahl der Treffer bezieht sich auf die geladene Liste. Im Dashboard lassen sich bei mehreren Hinweisen kritische, offene und bereits übernommene Fälle getrennt anzeigen. Die Historie eines Betriebs kann innerhalb der letzten 200 Einträge nach Text oder Person durchsucht und auf Notizen eingeschränkt werden.

## Sonderfreigaben

Pro Betrieb wird eine Ausnahme mit Begründung und Endzeit gespeichert. Das Datum wird in der Ortszeit des Geräts eingegeben. Ersetzen und vorzeitiges Beenden werden protokolliert. Eine Testverlängerung steht nur bei einer hinterlegten Testphase ohne Vertragsbeginn zur Wahl. Das neue Ende muss nach dem regulären Testende liegen. Die bisherige Laufzeit im Vertragsbereich bleibt sichtbar.

In dieser Version sind die Ausnahmen im Admin-Bereich dokumentiert. Die spätere Zugriffskontrolle und die Kundenerinnerungen müssen sie vor dem produktiven Abo-Start noch auswerten. Es gibt keine automatische Änderung von Zugriffsrechten, Kundenmails, Vertragsstatus oder Zahlungen. Kontosperren und Not-Aus bleiben vorrangig.
