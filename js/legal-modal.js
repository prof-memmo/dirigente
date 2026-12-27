/**
 * Fallback offline locale identico a:
 * https://prof-memmo.github.io/prof-memmo-gestione-siti/shared/legal-modal.js
 * Si attiva SOLO se lo script ufficiale non è raggiungibile (es. apertura offline / file://).
 */
(function () {
  "use strict";
  if (typeof window.openSharedModal === "function") return;

  const CSS = `
    #pmSharedOverlay {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(5, 10, 20, 0.82);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      z-index: 999999;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      box-sizing: border-box;
    }
    #pmSharedOverlay.pm-open { display: flex; }
    #pmSharedBox {
      background: #ffffff;
      border-radius: 20px;
      max-width: 680px;
      width: 100%;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.45);
      font-family: 'Inter', 'Segoe UI', sans-serif;
      color: #1e293b;
      overflow: hidden;
    }
    #pmSharedHeader {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.4rem 2rem;
      border-bottom: 1px solid #e2e8f0;
      background: #f8fafc;
      border-radius: 20px 20px 0 0;
      flex-shrink: 0;
    }
    #pmSharedHeader h2 { margin: 0; font-size: 1.25rem; font-weight: 700; color: #0f172a; }
    #pmCloseBtn {
      background: none; border: none; font-size: 1.6rem; line-height: 1;
      cursor: pointer; color: #64748b; padding: 0 4px; transition: color 0.2s;
    }
    #pmCloseBtn:hover { color: #0f172a; }
    #pmSharedBody {
      overflow-y: auto; padding: 1.8rem 2rem; flex: 1;
      line-height: 1.7; font-size: 0.95rem; color: #334155;
    }
    #pmSharedBody h3 {
      color: #2563eb; font-size: 1rem; font-weight: 700;
      margin: 1.4rem 0 0.4rem; padding-bottom: 4px;
      border-bottom: 2px solid #eff6ff;
    }
    #pmSharedBody h3:first-child { margin-top: 0; }
    #pmSharedBody ul { padding-left: 1.4rem; margin: 0.4rem 0; }
    #pmSharedBody ul li { margin-bottom: 0.3rem; }
    #pmSharedBody a { color: #2563eb; }
    #pmSharedBody p { margin: 0.3rem 0 0.6rem; }
  `;

  const PRIVACY_HTML = '<h3>1. Titolare del trattamento</h3><p>Il titolare del trattamento è <strong>Guglielmo Piersanti</strong>, contattabile all\'indirizzo email: <a href="mailto:prof.memmo@gmail.com">prof.memmo@gmail.com</a></p><h3>2. Finalità dell\'ecosistema</h3><p>L\'"Ecosistema Didattico Prof. Memmo" è una piattaforma educativa composta da più giochi e strumenti didattici (FantaLetteratura, La Rotta degli Eroi, La Corte della Commedia, La Palestra di Riflessione e altri), utilizzata a scopo educativo e ludico. La piattaforma può prevedere piani di accesso a pagamento per i docenti.</p><h3>3. Dati raccolti</h3><ul><li>Indirizzo e-mail e nome utente (tramite accesso Google o registrazione diretta)</li><li>Informazioni di utilizzo dei giochi (punteggi, attività didattiche, progressi)</li><li>Messaggi inviati tramite modulo di contatto o posta interna</li><li>Dati tecnici forniti automaticamente dalla piattaforma (tipo di dispositivo, dati di log)</li><li>Dati di sottoscrizione (piano scelto, data di registrazione)</li></ul><h3>4. Finalità del trattamento</h3><ul><li>Consentire l\'accesso all\'ecosistema e alle sue funzionalità</li><li>Gestire l\'esperienza didattica, le classi, le classifiche e i tornei interni</li><li>Migliorare il funzionamento del servizio</li><li>Rispondere alle richieste inviate tramite modulo di contatto o posta interna</li><li>Gestire gli abbonamenti e i piani di accesso</li></ul><p>Non vengono utilizzati per scopi commerciali o pubblicitari.</p><h3>5. Base giuridica</h3><p>Il trattamento si basa sull\'utilizzo dell\'ecosistema e sul consenso esplicito dell\'utente fornito in fase di registrazione.</p><h3>6. Conservazione dei dati</h3><p>I dati sono trattati in modo lecito e sicuro. Non vengono venduti né ceduti a terzi. Sono mantenuti solo per il tempo necessario al funzionamento didattico o su richiesta, salvo obblighi di legge. Vengono utilizzati servizi terzi per l\'archiviazione (<strong>Firebase / Google LLC</strong>).</p><h3>7. Servizi di terze parti</h3><p>L\'ecosistema utilizza: Firebase (autenticazione e database, Google LLC), Google Sign-In. Questi servizi possono raccogliere dati secondo le proprie privacy policy.</p><h3>8. Diritti dell\'utente</h3><ul><li>Accesso ai propri dati</li><li>Rettifica o cancellazione</li><li>Limitazione del trattamento</li><li>Revoca del consenso</li></ul><p>Per esercitare questi diritti: <a href="mailto:prof.memmo@gmail.com">prof.memmo@gmail.com</a></p><h3>9. Cookie</h3><p>Il sito non utilizza cookie di profilazione. Potrebbero essere presenti cookie tecnici necessari al funzionamento del servizio.</p><h3>10. Utenti minori</h3><p>L\'ecosistema è destinato a uso didattico e può essere utilizzato da minori nell\'ambito scolastico, sotto la supervisione del docente. Per uso al di fuori del contesto scolastico è responsabilità di un adulto assicurare le autorizzazioni necessarie. I genitori o tutori possono richiedere la cancellazione dei dati contattando il titolare.</p><h3>11. Modifiche alla Policy</h3><p>La presente informativa può essere aggiornata. Gli utenti saranno informati in caso di modifiche rilevanti tramite avviso sulla piattaforma.</p><h3>12. Riferimenti normativi</h3><p>Redatta in conformità al <strong>GDPR (Regolamento UE 2016/679)</strong> e alla normativa italiana in materia di protezione dei dati personali.</p>';

  const TERMINI_HTML = '<h3>1. Titolare del sito e Denominazione Sociale</h3><p>L\'Ecosistema Prof. Memmo è gestito da <strong>Prof. Memmo - Games&Co.</strong> di Guglielmo Piersanti. Email di contatto: <a href="mailto:prof.memmo@gmail.com">prof.memmo@gmail.com</a></p><h3>2. Accettazione dei Termini</h3><p>L\'accesso e l\'utilizzo dell\'Ecosistema Prof. Memmo e delle relative piattaforme didattiche implicano l\'accettazione integrale dei presenti Termini e Condizioni. Se l\'utente non intende accettare tali condizioni, è invitato a non utilizzare i servizi.</p><h3>3. Descrizione dell\'attività: Prof. Memmo</h3><p>Prof. Memmo è un progetto educativo digitale dedicato alla scuola secondaria di primo grado. Il progetto offre risorse, attività didattiche, giochi educativi e ambienti digitali interattivi destinati principalmente a docenti e studenti. Attraverso l\'Ecosistema Prof. Memmo è possibile accedere, in base al piano scelto, a piattaforme e strumenti didattici quali giochi educativi, attività interattive, simulazioni, missioni e materiali per l\'apprendimento. I servizi a pagamento sono forniti attraverso abbonamenti annuali e consentono l\'accesso alle funzionalità e ai contenuti previsti dal relativo piano.</p><h3>4. Piani e prezzi</h3><p>Gli abbonamenti a pagamento hanno durata annuale e si rinnovano automaticamente alla scadenza, salvo disdetta. Il rinnovo viene effettuato tramite il metodo di pagamento associato all\'abbonamento. È possibile disdire l\'abbonamento prima della successiva data di rinnovo. In caso di disdetta, l\'accesso alle funzionalità del piano rimane attivo fino alla conclusione del periodo già pagato, salvo quanto previsto dai Termini e condizioni. I prezzi e le caratteristiche dei singoli piani sono indicati nella pagina dedicata "Prezzi e Piani". Gli studenti inseriti in una classe didattica creata da un docente non sono soggetti a costi aggiuntivi.</p><h3>5. Pagamenti</h3><p>I pagamenti degli abbonamenti sono gestiti tramite Stripe, piattaforma di pagamento sicura e indipendente. Prof. Memmo non gestisce né memorizza direttamente i dati completi delle carte di pagamento. Al momento del pagamento l\'utente viene reindirizzato alla pagina di pagamento sicura e protetta di Stripe.</p><h3>6. Rinnovo e disdetta dell\'abbonamento</h3><p>Gli abbonamenti annuali si rinnovano automaticamente per un ulteriore periodo di un anno alla relativa data di scadenza. L\'utente può disdire il rinnovo del proprio abbonamento prima della successiva scadenza. La disdetta impedisce il rinnovo successivo, mentre l\'accesso ai contenuti e alle funzionalità del piano rimane disponibile fino al termine del periodo già pagato, secondo quanto previsto dai Termini e condizioni. Le modalità di gestione dell\'abbonamento e dei pagamenti sono indicate nell\'area personale e nei servizi messi a disposizione da Stripe.</p><h3>7. Assistenza</h3><p>Per informazioni sui servizi, sui piani di abbonamento, sugli acquisti o per ricevere assistenza tecnica e didattica è possibile contattare il supporto ufficiale: Email: <a href="mailto:prof.memmo@gmail.com">prof.memmo@gmail.com</a></p><h3>8. Utilizzo del servizio e regole di condotta</h3><p>L\'utente si impegna a utilizzare la piattaforma in modo corretto e conforme alle finalità educative, evitando di:</p><ul><li>Inviare messaggi offensivi, illeciti, diffamatori o spam;</li><li>Tentare di compromettere o eludere la sicurezza e l\'integrità delle piattaforme;</li><li>Utilizzare il servizio per scopi fraudolenti o commerciali non autorizzati;</li><li>Condividere le credenziali del proprio account con terzi;</li><li>Eludere i sistemi di abbonamento o accedere a funzionalità non previste dal proprio piano.</li></ul><h3>9. Modulo di contatto e posta interna</h3><p>L\'utente è l\'unico responsabile dei contenuti, dei messaggi e dei testi inviati tramite i moduli di contatto, le bacheche o la posta interna dei giochi. È severamente vietato inserire dati falsi o contenuti non pertinenti.</p><h3>10. Proprietà intellettuale e Licenza Didattica</h3><p>Tutti i contenuti presenti nell\'ecosistema (testi, narrazioni, schede didattiche, grafiche, marchi, meccaniche di gioco e software) sono di proprietà esclusiva dell\'autore e sono protetti tramite deposito e marcatura temporale presso Patamu. I contenuti sono inoltre distribuiti con licenza <strong>Creative Commons Attribuzione - Non commerciale - Non opere derivate 4.0 Internazionale (CC BY-NC-ND 4.0)</strong>. È vietata qualsiasi riproduzione, distribuzione, modifica o utilizzo commerciale non preventivamente autorizzato per iscritto.</p><h3>11. Limitazione di responsabilità</h3><p>I servizi sono forniti "così come sono". Il titolare adotta le migliori pratiche per garantire la continuità e la sicurezza della piattaforma, ma non risponde per eventuali temporanee interruzioni di rete, cause di forza maggiore o anomalie indipendenti dalla propria infrastruttura.</p><h3>12. Link esterni</h3><p>L\'ecosistema può contenere collegamenti a siti o servizi esterni di terze parti. Il titolare non esercita alcun controllo e non assume responsabilità per contenuti, privacy policy o pratiche di siti terzi.</p><h3>13. Modifiche ai Termini</h3><p>Il titolare si riserva il diritto di aggiornare o modificare i presenti Termini e Condizioni a seguito di evoluzioni normative o tecniche, dandone tempestiva comunicazione agli utenti sulla piattaforma.</p><h3>14. Legge applicabile e Foro competente</h3><p>I presenti Termini sono regolati dalla legge italiana e dal <strong>GDPR (Regolamento UE 2016/679)</strong>. Per qualsiasi controversia civile derivante dall\'interpretazione o esecuzione del servizio, il foro competente è quello previsto dalla legge applicabile.</p>';

  function injectCSS() {
    if (document.getElementById("pmSharedCSS")) return;
    const style = document.createElement("style");
    style.id = "pmSharedCSS";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function buildOverlay() {
    if (document.getElementById("pmSharedOverlay")) return;
    const overlay = document.createElement("div");
    overlay.id = "pmSharedOverlay";
    overlay.innerHTML =
      '<div id="pmSharedBox">' +
        '<div id="pmSharedHeader">' +
          '<h2 id="pmSharedTitle">Titolo</h2>' +
          '<button type="button" id="pmCloseBtn" aria-label="Chiudi">&times;</button>' +
        "</div>" +
        '<div id="pmSharedBody"></div>' +
      "</div>";
    document.body.appendChild(overlay);
    document.getElementById("pmCloseBtn").addEventListener("click", closeSharedModal);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) closeSharedModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSharedModal(); });
  }

  function closeSharedModal() {
    const overlay = document.getElementById("pmSharedOverlay");
    if (overlay) { overlay.classList.remove("pm-open"); document.body.style.overflow = ""; }
  }

  function openSharedModal(type) {
    if (type === "contatti") {
      window.open("https://prof-memmo.github.io/games/contatti.html", "_blank", "noopener,noreferrer");
      return;
    }
    injectCSS();
    buildOverlay();
    const overlay = document.getElementById("pmSharedOverlay");
    const title = document.getElementById("pmSharedTitle");
    const body = document.getElementById("pmSharedBody");
    if (type === "privacy") {
      title.textContent = "Privacy Policy";
      body.innerHTML = PRIVACY_HTML;
    } else if (type === "termini") {
      title.textContent = "Termini e Condizioni";
      body.innerHTML = TERMINI_HTML;
    } else {
      return;
    }
    overlay.classList.add("pm-open");
    document.body.style.overflow = "hidden";
    body.scrollTop = 0;
  }

  window.openSharedModal = openSharedModal;
  window.closeSharedModal = closeSharedModal;
})();
