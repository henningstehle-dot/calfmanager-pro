# CalfManager Pro 3.6.10

## Installation ab 3.6.9

1. Sicherung prüfen. In Supabase im SQL Editor die vollständige Datei supabase/migration_3_6_10.sql ausführen. Die Migration ergänzt zwei interne Tabellen mit Zeilenschutz und zwei Funktionen. Sie kann erneut ausgeführt werden, ohne gespeicherte Fristen zurückzusetzen.
2. In einer neuen Abfrage prüfen. Alle vier Ergebnisse sollten true sein.

```sql
select to_regprocedure('public.cm_care_3610(jsonb)') is not null as betreuung,
       to_regprocedure('public.cm_visit_3610(uuid)') is not null as besuch,
       (select relrowsecurity from pg_class where oid=to_regclass('cm364.care_config')) as fristen_rls,
       (select relrowsecurity from pg_class where oid=to_regclass('cm364.last_visit')) as besuche_rls;
```

3. Den Inhalt von calfmanager-pro-main in den bisherigen GitHub-Projektordner übernehmen. In GitHub Desktop Änderungen prüfen, committen und mit Push origin übertragen. Die Veröffentlichung abwarten. Die neue Datei public/cmp-3610.svg muss enthalten sein. Keine neuen Edge Functions, Secrets oder Cronjobs erforderlich.
4. App erneut öffnen, Version und Browserreiter prüfen. Bei zwischengespeichertem Symbol in einem neuen privaten Fenster gegenprüfen. Die Symbole der installierten App bleiben unverändert.

## Betriebsbetreuung

Als Plattformadministrator mit zweitem Faktor im Dashboard unter Betriebsbetreuung die Fristen prüfen. Die Standardwerte sind Vorschläge. Änderungen gelten für alle Betriebe und werden protokolliert. Die Karte aktualisiert sich bei sichtbarer Seite alle fünf Minuten. Durch Auswahl einer Zahl lässt sich die Anzeige filtern. Die erneute Auswahl hebt den Filter auf. Mehrere Hinweise können denselben Betrieb betreffen.

- Einrichtung nach 3 Tagen ab Betriebsanlage prüfen. Erfasst werden fehlender Betriebsname, Straße, fünfstellige PLZ, Ort und Inhaber. Die Prüfung umfasst auch Bestandsbetriebe. Fehlende Angaben sind ein Hinweis und starten keine Testphase.
- Inaktiv ab 30 Tagen ohne neuen gemeldeten Besuch. Die App meldet bei bestehender Verbindung das Öffnen des ausgewählten Betriebs, die Rückkehr zum sichtbaren Tab sowie weitere Bedienung mit mindestens zehn Minuten Abstand. Gespeichert wird nur der jüngste Zeitstempel je Betrieb. Es gibt keine rückwirkende Schätzung aus den Anmeldungen. Ohne Meldung erscheint unter Alle Betriebe „Noch kein Messwert“. Offline-Nutzung und ältere Versionen können die Anzeige verfälschen.
- Vorlauf 7 Tage für reguläre Testenden und befristete Sonderfreigaben. Es werden nur hinterlegte Fristen angezeigt. Der reguläre Termin bleibt bei einer gesonderten Verlängerung sichtbar. Testphasen ohne Vertragsdatensatz werden nicht erfunden.

Diese Hinweise ändern weder Zugriffe noch Verträge oder Zahlungen. Sie erscheinen im Dashboard und lösen keine zusätzlichen E-Mails aus.
