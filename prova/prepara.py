import sys,shutil,os,subprocess
# mette la cartella web nel progetto e aggiunge la prova alla copia di lavoro
src='ios/Cafausica/CafausicaApp.swift'
if sys.argv[1]=='vecchia':
    open(src,'w').write(subprocess.check_output(['git','show','c6561cd:'+src],text=True))
s=open(src).read()
load='        wv.load(URLRequest(url: URL(string: "cafausica://localhost/index.html")!))'
assert s.count(load)==1
seed='''        config.userContentController.addUserScript(languageScript)'''
assert s.count(seed)==1
s=s.replace(seed,seed+'''
        config.userContentController.addUserScript(WKUserScript(source: "(()=>{const d=new Date();localStorage.setItem('caf-benv','1');localStorage.setItem('caf-soglia',JSON.stringify(d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()));localStorage.setItem('cafausica-lang','it');localStorage.setItem('cafausica-theme','light');})()", injectionTime: .atDocumentStart, forMainFrameOnly: true))''')
if sys.argv[1]=='semi':
    open(src,'w').write(s);sys.exit()
s=s.replace(load,load+'\n        avviaProva(wv)')
s+=open('prova/Voce.swift.txt' if sys.argv[1]=='voce' else 'prova/Prova.swift.txt').read().replace('FORZA','true' if sys.argv[1]=='forzata' else 'false')
if sys.argv[1]=='voce':
    # nel simulatore mancano le lingue sul telefono: solo qui, per provare le parole italiane, si passa dai server di Apple
    a='richiesta.requiresOnDeviceRecognition = true';assert s.count(a)==1
    s=s.replace(a,'richiesta.requiresOnDeviceRecognition = r.supportsOnDeviceRecognition')
open(src,'w').write(s)
