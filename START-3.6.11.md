# CalfManager Pro 3.6.11

## Installation ab 3.6.10

1. Sicherung prüfen. In Supabase im SQL Editor den Inhalt von supabase/migration_3_6_11.sql ausführen. Die Datei ersetzt die bisherige Abfrage der Betriebsbetreuung und erweitert die Erzeugung der Admin-Mail. Sie aktiviert keinen Zeitplan und versendet selbst keine Nachricht. Bei aktivierter Tagesmail enthält bereits die nächste reguläre Ausgabe die neuen Hinweise.
2. In einer neuen Abfrage prüfen

```sql
select to_regclass('cm364.care_3611') is not null as betreuung,
       to_regprocedure('cm366.care_text_3611()') is not null as mailtext,
       position('care_text_3611' in pg_get_functiondef('public.cm_claim_366(uuid)'::regprocedure)) > 0 as eingebunden;
```

Drei Werte true bestätigen die Installation der Datenbankobjekte. Die Zustellung gesondert prüfen.

3. Den Inhalt von calfmanager-pro-main in den bisherigen Projektordner übernehmen. In GitHub Desktop Änderungen prüfen, committen und mit Push origin übertragen. Nach der Veröffentlichung 3.6.11 öffnen. Keine Änderungen an Edge Functions, JWT, SMTP oder Cron erforderlich.
4. Im Administrator-Dashboard unter Betriebsbetreuung die Filter und die Vorschau öffnen. Fehlende Verträge erzeugen keine fiktiven Termine. Unter Systemstatus die eingestellte Versandzeit prüfen. Bei aktiviertem Zeitplan die erste reguläre Tagesübersicht mit der App vergleichen. Zeitangaben in der Mail gelten für Berlin, in der App für das Gerät. Der Testknopf sendet weiterhin nur eine Testnachricht.

## Änderungen und Grenzen

Die reguläre Mail an webmaster@calfmanager-pro.de führt nach den bisherigen Hinweisen die Betriebsbetreuung je Betrieb auf. Bei aktivem Zeitplan enthält sie auch bei leerer Liste einen entsprechenden Hinweis. Betriebsnamen, fehlende Einrichtungsfelder und Fristen können enthalten sein. Interne Notiztexte und Freigabegründe werden dem neuen Abschnitt nicht hinzugefügt.

Der eingestellte Vorlauf gilt für Testende, befristete Freigaben, Vertragsende und Abrechnung. Abrechnungstermine sind ausschließlich hinterlegte Vertragsdaten. Bei identischem Vertragsende entfällt der Abrechnungshinweis. Eine laufende Testverlängerung verschiebt den angezeigten Testtermin. Allgemeine Zugangsfreigaben bleiben getrennt.

Die Vorschau verwendet zwei Fenster vor dem effektiven Testende (mehr als 144 bis einschließlich 168 Stunden sowie mehr als 0 bis einschließlich 24 Stunden). Sie erzeugt keine Kundenmail. Automatischer Testbeginn, Zugangsbeschränkungen, tatsächlicher Kundenversand und Zahlungsabwicklung bleiben aus. Bestehende Konten und Verträge bleiben unverändert.
