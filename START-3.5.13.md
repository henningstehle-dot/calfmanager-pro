# CalfManager Pro 3.5.13

Grundlage ist das ausgelieferte Paket 3.5.12. Spätere Änderungen aus anderen Projekten vor dem Kopieren abgleichen.

1. Im Supabase SQL Editor nur die Datei supabase/migration_3_5_13.sql vollständig ausführen. Die Migration ergänzt das zentrale Fehlerprotokoll. Sie ist wiederholbar. Keine alten SQL-Skripte ausführen. Der kombinierte Not-Aus-Hook bleibt unverändert.
2. Den Inhalt von calfmanager-pro-main in das vorhandene GitHub-Desktop-Projekt kopieren. Ordner zusammenführen, .git und Umgebungseinstellungen behalten. Änderungen kontrollieren, auf main committen und pushen. Die früheren Videos bleiben bei diesem Vorgehen eventuell im Projekt liegen, werden aber von 3.5.13 nicht geladen.
3. Nach dem Deployment in 3.5.12 Eingaben speichern, Update annehmen und Version prüfen. Als Admin unter Systemstatus das Synchronisierungsprotokoll kontrollieren. Ohne Migration bleibt die Übersicht nicht verfügbar.
4. Mit einem normalen Testkonto einen Betrieb online öffnen. Den Status in der Kopfzeile antippen und Zeitpunkt der Kopie prüfen. Nach dem ersten vollständigen Laden offline neu öffnen, dann wieder verbinden und erneut abgleichen. Im Offlinebetrieb steht nur der bereits gespeicherte Datenumfang zur Verfügung. Neue Anmeldungen, das Video und serverabhängige Aktionen benötigen Internet. Es gibt keine allgemeine Offline-Bearbeitung.

## Datenstatus
Die Anzeige bezieht sich auf den Abruf von Kälbern, Ereignissen und Team, die lokale Bestandskopie und bestehende wartende Gewichtseinträge. Die Zeit der Kopie ist keine Garantie für die Aktualität aller App-Bereiche. Bei Wiederverbindung wird der Abgleich erneut angestoßen.

## Fehlerübersicht
Nur Plattform-Admins sehen die letzten 30 Kalendertage. Die Tabelle erfasst je Tag und Fehlerart Anzahl und letzten Zeitpunkt. READ steht für Datenabruf, CACHE für Schreiben, QUEUE für lokalen Speicherzugriff und SEND für Übertragung. Keine Freitexte, Konten, Adressen oder Tierdaten in der Statistik. Pro laufender App höchstens eine Meldung je Kategorie pro Minute. Ohne Verbindung werden keine Meldungen nachgeliefert. Alte Summen werden beim nächsten Protokolleintrag entfernt.

## Film
Der Anflug und die Durchfahrt am Stalltor sind entfernt. Die Gruppenansicht auf Stroh ist eine KI-generierte Standaufnahme. Es folgt ein kurzer Film mit Kälbern am Unterstand von https://www.pexels.com/video/video-of-a-cow-7632788/ . Übrige Quellen siehe ANMELDUNG-3.5.11.md. Die Aufnahmen illustrieren die App und stammen von verschiedenen Betrieben.

## Ausblick
Die E-Mail an den Plattform-Admin bei Erstregistrierung bleibt für 3.5.14 vorgesehen. Push-Nachrichten und fachliche Erweiterungen pausieren.
