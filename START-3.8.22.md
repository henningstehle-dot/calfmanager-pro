# CalfManager Pro 3.8.22

Voraussetzung ist 3.8.21 inklusive Migration. Zunächst Datenbank sichern und supabase/migration_3_8_22.sql im SQL-Editor ausführen. Anschließend Projekt wie gewohnt mit GitHub Desktop übernehmen, Prüfungen und Android-Testbuild abwarten. Die Supabase-Konfiguration bleibt bestehen.

## Abnahme im Testbetrieb

1. Unter Betrieb → Gesundheit einen Maßnahmenplan mit Aufgabe, Nachkontrolle und einer gültigen Testvorlage mit Menge und Einheit hinterlegen.
2. Online unter Fütterung bei einem Kalb + antippen, Krankheit wählen und zurückgehen. Es darf kein Eintrag entstehen.
3. Erneut wählen, Vorschau mit Ohrmarke und Plan prüfen und bestätigen. Im Profil den offenen Fall und in Aufgaben die Termine prüfen. Keine Gabe ist bereits erledigt.
4. Mit dem zweiten Teamkonto dieselbe Krankheit am selben Tag erneut melden. Es dürfen keine doppelten Termine entstehen. Ohne hinterlegten Plan wird nur der Fall erfasst.
5. Die Tränkeampel bleibt unabhängig. Bei unklarer Netzantwort vor erneutem Versuch das Profil prüfen.

Lokaler Datenbanktest mit Ersatzfunktion für den älteren Behandlungskern schedule_treatment_320. Im Testbetrieb die Anzahl der geplanten Gaben je Tag und den Verlauf prüfen.
