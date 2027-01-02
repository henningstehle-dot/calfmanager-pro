import {spawnSync} from 'node:child_process';
import {appendFileSync} from 'node:fs';
const suites=[
 ['Notizen und Tierarztbehandlung','TEAM34'],
 ['Kombinationsplan und Vorgaben','COMBO33'],
 ['Terminplanung','PLAN32'],
 ['Wiederkehrende Aufgaben','ROUTINE31'],
 ['Nachkontrollen und Ergebnis','REVIEW29'],
 ['Aktionsauswahl und Dialog schließen','MENU27'],
 ['Fütterung, Krankheit und Erledigung im Team','BOOK3824'],
 ['Kalb anlegen ohne Vorlagen','LAYOUT3816'],
 ['Datumsanzeige, Vorschau und Nachkontrollen','AGENDA'],
 ['Gruppenfortschritt und Alterssortierung','GROUP3810'],
 ['Tagesliste und Navigation auf Smartphone und Tablet','DAY'],
 ['Abmeldung und Wechsel von der Betriebsleitung zum Mitarbeiter','SESSION'],
 ['Bestandsprüfung, Betriebsfilter und Geburtsdatum','DATA'],
 ['Versionswechsel, Eingabeschutz und Offline-Start','UPDATE'],
 ['Anmeldung, Kälberprofil, Aufgaben, Fütterung und Offline-Abgleich',''],
 ['Datenstatus, erneuter Abgleich und Offline-Anzeige','STATUS'],
 ['Große Schrift, mobile Darstellung und Tastatur','ACCESS'],
 ['Listenposition, Archiv und Filter','LIST'],
 ['Doppelklick und Verbindungsfehler','SAVE'],
 ['Eingaben und Abbruchdialoge','COMFORT']
];
const summary=process.env.GITHUB_STEP_SUMMARY;
const log=text=>{if(summary)appendFileSync(summary,text+'\n')};
log('## CalfManager Pro · Browsertests mit lokalen Testdaten\n\n| Prüfung | Ergebnis |\n|---|---|');
for(const [title,mode] of suites){
 const env={...process.env};
 for(const [,id] of suites)delete env['CM_'+id+'_ONLY'];
 if(mode)env['CM_'+mode+'_ONLY']='1';
 console.log('::group::'+title);
 const result=spawnSync(process.execPath,['tests/browser.mjs'],{env,stdio:'inherit',timeout:110000});
 console.log('::endgroup::');
 if(result.error)console.error(result.error);
 const ok=result.status===0;
 log('| '+title+' | '+(ok?'Bestanden':'Fehlgeschlagen')+' |');
 if(!ok){console.error('::error::'+title);process.exitCode=1}
}
