# CalfManager Pro 3.8.15

[Installation](START-3.8.15.md)

[Installation und Prüfung](START-3.8.1.md)

[Installation und Abnahme](START-3.7.0.md)

[Installation von 3.6.15](START-3.6.15.md)

[Installation von 3.6.14](START-3.6.14.md)

[Installation von 3.6.13](START-3.6.13.md)

[Installation von 3.6.12](START-3.6.12.md)

[Installation von 3.6.11](START-3.6.11.md)

[Installation von 3.6.10](START-3.6.10.md)

[Installation von 3.6.9](START-3.6.9.md)

[Update 3.6.8](START-3.6.8.md)

[Update der Administration 3.6.7](START-3.6.7.md)

[Installation und Tagesübersicht 3.6.6](START-3.6.6.md)

[Installation und Finanzübersicht 3.6.5](START-3.6.5.md)

[Installation und Tarifverwaltung 3.6.4](START-3.6.4.md)

[Installation und Kundenportal 3.6.3](START-3.6.3.md)

[Installation und Rollenverwaltung 3.6.2](START-3.6.2.md)

Mobile Web-App für die tägliche Kälberarbeit im Stall. CalfManager Pro verwendet React, TypeScript, Vite und Supabase. Das Frontend läuft als installierbare PWA auf GitHub Pages. Supabase trennt die Daten der Betriebe über Row Level Security.

## Version 3.6.0

[Update von 3.5.29 und Praxistest](START-3.6.0.md)

Die folgenden älteren Anleitungen dokumentieren frühere Versionsstände.

## Version 3.2.4

[Release-Anleitung](RELEASE-3.2.4.md)

## Version 3.2.3

Die Release-Anleitung beschreibt die Korrektur der Fütterungsampel, die Prüfungen und das PWA-Update. [Release-Anleitung](RELEASE-3.2.3.md)

## Lokal starten

Verwendet eine aktuelle Version von Node.js 22 ab 22.18. Kopiert `.env.example` nach `.env.local` und tragt `VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY` für ein lokales Backend ein. Verwendet im Frontend den Publishable- oder Anon-Key.

```bash
npm ci
npm test
npm run build
npm run dev
```

Die App ist standardmäßig unter `http://localhost:5173` erreichbar. Frische lokale Datenbanken benötigen ein vollständiges Schema der Ausgangsversion 3.2.1 und anschließend die Migration für 3.2.2. [Hinweise zum lokalen Schemaaufbau](RELEASE-3.2.2.md#lokale-installation)

## GitHub Pages

Der bestehende Workflow baut das Frontend mit den Actions-Variablen `VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY` und veröffentlicht bei einem Push auf `main`. Die GitHub-Pages-Adresse muss in der Supabase-URL-Konfiguration als Rücksprungziel hinterlegt sein. [Deployment-Workflow](.github/workflows/deploy.yml)
