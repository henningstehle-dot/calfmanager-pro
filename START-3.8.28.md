# Behandlungspläne · 3.8.28
1. Auf dem Stand 3.8.27 die Migration supabase/migration_3_8_28.sql einmal im Supabase SQL Editor ausführen. Die früheren Migrationen einschließlich 3.8.21, 3.8.22, 3.8.24 und 3.8.26 werden vorausgesetzt.
2. Projekt wie bisher über GitHub Desktop übernehmen. Android neu bauen und auf dem iPhone die Web-App aktualisieren. Beide Geräte auf 3.8.28 prüfen.
3. Im Testbetrieb unter Betrieb → Gesundheit → Behandlungspläne eine Krankheit wählen. Maßnahme, Beginn, Dauer und Häufigkeit festlegen. Betriebsleitung und Mitarbeiter können Pläne bearbeiten. Es sind keine Standarddosierungen vorgegeben.
4. Über Fütterung → + beim Kalb → Krankheit löst der Tipp auf den Namen sofort die Meldung aus. Ein Fall wird dokumentiert, das Kalb auf Rot gesetzt und die Aufgaben werden geplant. Ohne Plan entsteht „Behandlung festlegen“. Eine Gabe erst nach Durchführung bestätigen.
5. Mit Testdaten auf beiden Geräten Ohrmarke, Fälligkeit, Menge, Einheit und Nachkontrolle vergleichen. Doppelte Meldungen derselben Krankheit am selben Tag und offene gleichartige Fälle werden abgefangen. Änderungen am Plan gelten für neue Fälle. Die Genesung wird nicht automatisch bestätigt.
