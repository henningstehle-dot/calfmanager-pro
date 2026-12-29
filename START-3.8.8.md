# CalfManager Pro 3.8.8 Ausgabe 2 · Tagesliste und Navigation

Altersfilter, optionaler Name, kompakte Listen, neuer Abtränkepfeil und Boxenverwaltung links. Bei aktiver Abtränkung bleibt Platz für den aktuellen Tag. Die gemeinsame Tagesliste enthält keine persönliche Zuweisung. Android-VersionCode 30809 wurde für diese Ausgabe reserviert. Bei der nächsten Version mindestens 30810 verwenden.
1. ZIP entpacken und den Inhalt von calfmanager-pro-main in den bisherigen lokalen GitHub-Ordner übernehmen. .git, lokale Einstellungen und eigene Schlüssel behalten. Keine Schlüssel hochladen.
2. In GitHub Desktop Änderungen prüfen, Commit to main und Push origin. GitHub Pages stellt die Web-App für Nikolas bereit. Keine Supabase-Migration.
3. Actions → Android-Testversion → Run workflow → main. Nach erfolgreichem Lauf unter Artifacts das Paket CalfManager-Android-Test herunterladen, entpacken und app-debug.apk öffnen.
4. Bei einem Signaturkonflikt zuerst alle lokalen Einträge synchronisieren und den Stand auf dem zweiten Gerät kontrollieren. Die alte Installation bis dahin behalten. Die temporäre Debug-Signatur kann je Lauf wechseln.

## Gemeinsam prüfen
- Auf Smartphone und Tablet die fünf Ziele und das Zahnrad neben dem Konto testen. Betrieb wechseln.
- Übersicht → Aufgaben öffnet Unser Tag mit überfälligen und heutigen Arbeiten im Betrieb. Es gibt noch keine personenbezogene Zuordnung. Erledigte Einträge nach dem Abgleich auf dem zweiten Gerät prüfen. In der Tagesliste erscheinen nur geladene Erledigungen. Die vollständige Betriebshistorie bleibt über Aufgaben → Erledigt erreichbar.
- Über die untere Leiste Aufgaben aufrufen und Planungen, Serien und Behandlungen prüfen. Wiederholungen folgen den bestehenden Regeln. Keine Änderung der Rechte, der Datenbank oder der Signierung.
- Offline bleibt die gespeicherte Liste schreibgeschützt.

3.8.9 ist für die vereinfachte Anlage von Einzel- und Serienaufgaben vorgesehen.
