# CalfManager Pro 3.8.7 · Android vorbereiten

Die ZIP enthält den Quellcode für Android und die bisherige Web-Testversion. Sie enthält keine installierbare APK. Die Store-Veröffentlichung und iOS folgen separat.

## Empfohlener Weg über GitHub Desktop

1. ZIP entpacken. Den Inhalt von calfmanager-pro-main in den bestehenden Projektordner übernehmen. package.json, android, capacitor.config.json und .github müssen nebeneinander liegen. Die vorhandenen .git und lokalen Einstellungen behalten.
2. In GitHub Desktop kontrollieren, dass .github/workflows/android-test.yml sowie android/gradle/wrapper/gradle-wrapper.jar enthalten sind. Keine eigenen Zugangsdaten, .env, local.properties oder Signaturschlüssel hochladen.
3. Commit to main und Push origin. Der bestehende Pages-Workflow aktualisiert dabei wie bisher die Web-Testversion. Der Android-Workflow ist separat.
4. Im GitHub-Repository Actions → Android-Testversion → Run workflow → main → Run workflow wählen. Er verwendet die bisherigen Repository-Variablen VITE_SUPABASE_URL und VITE_SUPABASE_ANON_KEY. Ausschließlich den öffentlichen anon- oder Publishable-Schlüssel verwenden. Keine Service- oder Secret-Schlüssel.
5. Bei Erfolg unten unter Artifacts das Paket CalfManager-Android-Test herunterladen, entpacken und app-debug.apk auf das Testgerät übertragen. Bei Fehlern den ersten roten Schritt aufklappen. Keine Zugangsdaten im Screenshot zeigen.
6. Nur mit Testbetrieb arbeiten. Es wird dasselbe Supabase-Projekt wie bei GitHub Pages verwendet. Bei neuem Signaturschlüssel kann ein späterer Testbuild eine Neuinstallation erfordern. Zuvor alle lokalen Daten synchronisieren. Die bisherige Browser-App nicht löschen.

## Alternative mit Android Studio

Im Projektordner in einer Windows-Eingabeaufforderung npm ci ausführen. Für lokale Builds .env.example als .env.local kopieren und beide öffentlichen Werte eintragen. Danach npm run android:open ausführen. Das Skript erstellt und synchronisiert die App-Dateien vor dem Öffnen des bestehenden Projekts. Kein neues Projekt anlegen. Bei Quellcodeänderungen npm run android:sync wiederholen. Java 21 und Android SDK 37 sind vorgesehen. Auf Windows ARM ist der lokale Build ungeprüft.

## Stand und Grenzen

Capacitor 9.2.1, vorläufige Kennung de.hnstallsoft.calfmanagerpro mit .test für Debug, Version 3.8.7 (30807). Die Kennung vor dem ersten Store-Upload festlegen. Das Originalsymbol wird übernommen. Der Web-Service-Worker bleibt aus dem Android-Paket heraus. Das native Projekt bezieht die Oberfläche aus dem lokalen Paket. Das garantiert noch keinen vollständigen Offlinebetrieb.

52 Unit-Tests, neun lokale Browser-Testgruppen, Web-Versionswechsel, Capacitor-Synchronisierung und Login-Bildschirm der kopierten Webdateien geprüft. Gradle konnte in der Entwicklungsumgebung die Distribution nicht herunterladen. Noch offen sind APK-Build, native Bildschirmränder, Anmeldung auf echten Geräten, Zurück-Taste, Kamera, Einladungslinks und Offline-Daten. Keine neue Supabase-Migration.
