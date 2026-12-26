# CalfManager Pro 3.6.14

## Installation ab 3.6.13

1. Sicherung kontrollieren. Die Datei supabase/migration_3_6_14.sql in Supabase im SQL Editor vollständig ausführen. Die letzte Abfrage muss für auftraege, intern und finanzansicht jeweils true ergeben. Geprüft werden die Tabelle, der gesperrte Direktaufruf für angemeldete Nutzer und die Einbindung in die Finanzabfrage.
2. Den Inhalt von calfmanager-pro-main in den bisherigen Projektordner übernehmen. In GitHub Desktop Änderungen prüfen, committen und mit Push origin übertragen. Den Abschluss von Build und Deployment prüfen. Keine Änderungen an JWT, Edge Functions, Zeitplänen oder Zugangsdaten.
3. Als berechtigter Admin mit zweitem Faktor Finanzen → Datenquellen öffnen. Ohne Anbindung ist „Nicht verbunden“ korrekt. Unter „Wie werden Zahlungen gezählt?“ die Erläuterung öffnen. Zeitraumauswahl und bisherige Beträge überprüfen.

## Umfang

Die Migration legt eine leere interne Auftragstabelle mit Zeilenschutz an und ergänzt die geschützte Finanzansicht. Sie startet keine Übertragungen. Keine Kunden-, Vertrags- oder Zahlungsdaten werden an Dritte gesendet. Es gibt keine neuen Einzüge, Kosten oder Zugangssperren.

## Übergabe an die künftige serverseitige Anbindung

Nur vollständige, geprüfte EUR-Datenstände für CalfManager Pro übernehmen. Für jede Quelle getrennt eine stabile Ereigniskennung ohne personenbezogene Daten und eine streng steigende Revision verwenden. Ein Bankposten braucht eine beständige eindeutige Referenz. Die Erkennung derselben Buchung unter verschiedenen Referenzen ist Aufgabe der Anbindung.

1. Erst nach Prüfung der Anbieter-Signatur oder einem authentifizierten Abruf cm365.request14 mit Quelle books oder billing, Ereigniskennung und Revision aufrufen. Regelmäßige Kontrollabrufe müssen dasselbe Verfahren verwenden.
2. Ein späterer Hintergrunddienst ruft cm365.claim14 je Quelle auf. Der neueste Auftrag erhält eine zehnminütige Reservierung. Den Abruf außerhalb der Datenbanktransaktion durchführen.
3. cm365.finish14 mit Quelle, Reservierung und vollständigem Datenstand gemäß cm365.receive aufrufen. SQL NULL meldet einen Abruffehler. Die Quellenangabe und Revision müssen zum Auftrag passen. Datenstände müssen den bisherigen Zeitraum abdecken. Ausstehende ältere Aufträge werden durch einen erfolgreichen neueren Vollstand ersetzt.
4. Bei Fehlern wird der nächste Abruf nach 5, 10, 20, 40 und 80 Minuten möglich. Nach sechs Fehlversuchen bleibt der Auftrag blockiert. Nach Ursachenklärung einen neuen Vollstand mit höherer Revision und neuer Ereigniskennung einreichen. Ein abgelaufener Reservierungsschlüssel kann keine Daten überschreiben.

Noch offen sind Anbieterwahl, produktive Authentifizierung, Hintergrunddienst, automatische Kontrollabrufe und Abnahme mit echten Schnittstellen. Die internen Funktionen nicht für Browser freigeben. Die Wiederholungen betreffen ausschließlich den Datenabruf.

Bei einem Frontendproblem kann die App auf 3.6.13 zurückgestellt werden. Die Finanzabfrage liefert zusätzliche Felder, welche die Vorversion ignoriert. Keine Finanzdaten löschen.
