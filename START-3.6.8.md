# Update von 3.6.7 auf 3.6.8

Die Dateien aus calfmanager-pro-main in den bisherigen Projektordner übernehmen. In GitHub Desktop Änderungen prüfen, committen und mit Push origin übertragen. Veröffentlichung abwarten. Bei einem wartenden Update alle App-Fenster schließen und erneut öffnen. Die Versionsanzeige sollte 3.6.8 melden.

Für dieses Update sind keine Änderungen an Supabase, Edge Functions, Zeitplänen oder Abos erforderlich.

## Prüfung nach dem Update

- Smartphone im Hochformat öffnen. Die fünf Reiter erscheinen in zwei Reihen mit kurzen Bezeichnungen. Die vollständigen Namen stehen auf den Unterseiten.
- Unter Finanzen Monat, Jahr und freie Auswahl durchgehen. Bei ausreichender Breite stehen Datumsfelder und Tasten bündig nebeneinander, bei wenig Platz untereinander.
- Im Live Showcase die ersten beiden Szenen ansehen. Die Zähler zeigen ganze Werte in zwei festen Spalten. Ab Szene drei gilt die bisherige Darstellung.
- In der Betriebsverwaltung die Abo-Kennzeichen und die Einträge der Betriebshistorie prüfen.

Die automatisierten Layouttests verwenden lokale Beispieldaten. Der Test tests/showcase368.mjs prüft die Position der rechten Zähler bei vier Bildschirmbreiten.
