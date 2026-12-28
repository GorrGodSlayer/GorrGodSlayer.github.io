/* Site languages. The Italian text lives in the pages; this file holds the other three:
     "Italian text": ["English", "French", "German"]
   Each language is written on its own, not word for word, so the lines need not match exactly.
   If you change an Italian text in a page, change it here too, or that line stays in Italian.
   The motto "All ready, just enjoy" is left out on purpose: it stays in English everywhere.
   \u00a0 is a space that never breaks across lines (French puts one before : ? !). */
const WORDS = {
  // Bar and menu
  "Vai ai lavori": ["Skip to the work", "Aller aux réalisations", "Zu den Projekten"],
  "GD Agency, inizio pagina": ["GD Agency, home", "GD Agency, accueil", "GD Agency, Startseite"],
  "Principale": ["Main", "Principale", "Hauptnavigation"],
  "Lingua": ["Language", "Langue", "Sprache"],
  "Home": ["Home", "Accueil", "Start"],
  "Lavori": ["Work", "Réalisations", "Projekte"],
  "Chi siamo": ["About", "L’agence", "Agentur"],
  "Servizi": ["Services", "Services", "Leistungen"],
  "Talent": ["Talent", "Talents", "Talents"],
  "Dove siamo": ["Location", "Nous trouver", "Standort"],
  "Contatti": ["Contact", "Contact", "Kontakt"],
  "Menu": ["Menu", "Menu", "Menü"],
  "Chiudi": ["Close", "Fermer", "Schließen"],

  // Opening screen and statement
  "Creatività che porta risultati": ["Creative strategy that drives results", "La création au service des résultats", "Kreative Ideen, die wirken"],
  "In GD Agency uniamo strategia e design per far crescere i brand.": ["At GD Agency, strategy meets design to help brands grow with confidence.", "Chez GD Agency, nous allions stratégie et design pour faire grandir les marques.", "Bei GD Agency verbinden wir Strategie und Design, damit Marken wachsen können."],

  // Services ("Collaborative" and "Process" are two lines of one title)
  "I nostri servizi": ["Our Services", "Nos services", "Was wir machen"],
  "Foto, video e siti web per eventi, prodotti e aziende.": ["Photography, video and websites for events, products and companies.", "Photo, vidéo et sites web pour vos événements, vos produits et votre entreprise.", "Fotos, Videos und Websites für Events, Produkte und Unternehmen."],
  "E-commerce": ["eCommerce", "E-commerce", "E-Commerce"],
  "Video": ["Video", "Vidéo", "Video"],
  "Un lavoro": ["Collaborative", "Un travail", "Echte"],
  "di squadra": ["Process", "d’équipe", "Teamarbeit"],

  // Work
  "I nostri lavori": ["Selected Work", "Nos réalisations", "Ausgewählte Projekte"],
  "Foto live": ["Concert photography", "Photo de concert", "Konzertfotografie"],
  "Street style": ["Street style", "Street style", "Street Style"],
  "Still life": ["Product photography", "Photo produit", "Produktfotografie"],
  "Video aziendale": ["Corporate film", "Film d’entreprise", "Imagefilm"],
  "Video dell’evento": ["Event video", "Vidéo événementielle", "Eventvideo"],
  "Foto per hotel": ["Hotel photography", "Photo hôtelière", "Hotelfotografie"],
  "Sito web": ["Website", "Site web", "Website"],

  // Contact
  "Raccontaci il tuo progetto": ["Tell us about your project", "Parlez-nous de votre projet", "Was haben Sie vor?"],
  "Cosa ti serve?": ["What do you need?", "De quoi avez-vous besoin\u00a0?", "Worum geht es?"],
  "Foto": ["Photography", "Photo", "Foto"],
  "Nome": ["Name", "Nom", "Name"],
  "Quando": ["When", "Date", "Termin"],
  "Dove": ["Where", "Lieu", "Ort"],
  "Messaggio": ["Message", "Message", "Nachricht"],
  "Scrivici": ["Email us", "Nous écrire", "E-Mail schreiben"],
  "Si apre la tua app di posta con il messaggio già pronto.": ["Your email app opens with the message ready to send.", "Votre messagerie s’ouvre avec le message déjà prêt.", "Ihr E-Mail-Programm öffnet sich mit der fertigen Nachricht."],
  "Se l’app di posta non si è aperta, scrivici a": ["If your email app didn’t open, write to", "Si votre messagerie ne s’est pas ouverte, écrivez-nous à", "Falls sich nichts geöffnet hat, schreiben Sie uns an"],
  "Manca l’indirizzo email di GD Agency: inseriscilo in config.js.": ["GD Agency’s email address is missing: add it in config.js.", "L’adresse e-mail de GD Agency est manquante\u00a0: ajoutez-la dans config.js.", "Die E-Mail-Adresse von GD Agency fehlt: bitte in config.js eintragen."],
  "Nuovo progetto": ["New project", "Nouveau projet", "Projektanfrage"],
  "Email": ["Email", "E-mail", "E-Mail"],
  "Telefono": ["Phone", "Téléphone", "Telefon"],
  "in arrivo": ["coming soon", "à venir", "folgt in Kürze"],

  // Closing screen ("Art Direction +" and "Brand Design" are two lines of one title)
  "Guarda lo showreel": ["Play reel", "Voir le showreel", "Showreel ansehen"],
  "Siamo a Milano": ["Based in Milan", "Basée à Milan", "In Mailand zu Hause"],
  "Art Direction +": ["Art Direction +", "Direction artistique +", "Art Direction +"],
  "Brand Design": ["Brand Design", "Identité de marque", "Markendesign"],
  "P. IVA": ["VAT no.", "N° de TVA", "USt-IdNr."],
  "Privacy": ["Privacy", "Confidentialité", "Datenschutz"],
  "Come usiamo i tuoi dati": ["How we use your data", "Comment nous utilisons vos données", "So nutzen wir Ihre Daten"],
  "Informativa privacy, GD Agency": ["Privacy policy, GD Agency", "Politique de confidentialité, GD Agency", "Datenschutzerklärung, GD Agency"],
  "Quali dati raccoglie GD Agency, perché, e come farli correggere o cancellare.": ["What data GD Agency collects, why, and how to have it corrected or deleted.", "Les données que GD Agency recueille, pourquoi, et comment les faire corriger ou supprimer.", "Welche Daten GD Agency erhebt, wozu, und wie man sie berichtigen oder löschen lässt."],
  "P. IVA 15489821007": ["VAT no. 15489821007", "N° de TVA 15489821007", "USt-IdNr. 15489821007"],
  "Torna su": ["Back to top", "Haut de page", "Nach oben"],

  // Project pages
  "Live sul palco, dal rosso al viola.": ["Live on stage, from red to violet.", "Sur scène, du rouge au violet.", "Live auf der Bühne, von Rot bis Violett."],
  "Live sul palco: primi piani, luci e un abbraccio.": ["Live on stage: close-ups, lights and a hug.", "Sur scène\u00a0: gros plans, lumières et une accolade.", "Live auf der Bühne: Nahaufnahmen, Licht und eine Umarmung."],
  "Street style tra invitati, fotografi e ombrelli.": ["Street style among guests, photographers and umbrellas.", "Street style entre invités, photographes et parapluies.", "Street Style zwischen Gästen, Fotografen und Regenschirmen."],
  "Street style alla luce del giorno: volti, tessuti, dettagli.": ["Street style in daylight: faces, fabrics and details.", "Street style en lumière naturelle\u00a0: visages, matières, détails.", "Street Style bei Tageslicht: Gesichter, Stoffe, Details."],
  "Un evento aziendale tra presentazione, talk e show cooking. In tre versioni: lunga, breve e verticale.": ["A company event with a presentation, a talk and live cooking. In three versions: full, short and vertical.", "Un événement d’entreprise avec présentation, échanges et cuisine en direct. En trois versions\u00a0: longue, courte et verticale.", "Ein Firmenevent mit Präsentation, Talk und Live-Cooking. In drei Fassungen: lang, kurz und im Hochformat."],
  "Versione lunga, 1 min 18 s": ["Full version, 1 min 18 s", "Version longue, 1 min 18 s", "Langfassung, 1:18 Min."],
  "Versione verticale, 39 s": ["Vertical version, 39 s", "Version verticale, 39 s", "Hochformat, 39 Sek."],
  "Versione breve, 42 s": ["Short version, 42 s", "Version courte, 42 s", "Kurzfassung, 42 Sek."],
  "Due gin, Old Tom e Dry: su pietra, su fondo bianco e scontornati.": ["Two gins, Old Tom and Dry: on stone, on white and cut out.", "Deux gins, Old Tom et Dry\u00a0: sur pierre, sur fond blanc et détourés.", "Zwei Gins, Old Tom und Dry: auf Stein, auf Weiß und freigestellt."],
  "Dentro un’azienda di climatizzazione e refrigerazione: l’officina, l’ufficio tecnico e la sede.": ["Inside an air conditioning and refrigeration company: the workshop, the technical office and the headquarters.", "Dans les coulisses d’une entreprise de climatisation et de réfrigération\u00a0: l’atelier, le bureau d’études et le siège.", "Einblick in ein Unternehmen für Klima- und Kältetechnik: Werkstatt, Planung und Firmensitz."],
  "Camere, piscina e vigneti, visti da terra e dall’alto.": ["Rooms, pool and vineyards, from the ground and from the air.", "Les chambres, la piscine et les vignes, au sol et vues du ciel.", "Zimmer, Pool und Weinberge, am Boden und aus der Luft."],
  "Storia, prodotti, referenze e assistenza: tutto il gruppo in un solo sito.": ["The group’s history, products, references and support, all in one place.", "L’histoire du groupe, ses produits, ses références et son assistance, réunis sur un seul site.", "Geschichte, Produkte, Referenzen und Support der Gruppe auf einer Website."],

  // Page description for search engines
  "GD Agency, Milano. Foto, video e siti web per eventi, prodotti e aziende.": ["GD Agency, Milan. Photography, video and websites for events, products and companies.", "GD Agency, à Milan. Photo, vidéo et sites web pour les événements, les produits et les entreprises.", "GD Agency, Mailand. Fotos, Videos und Websites für Events, Produkte und Unternehmen."],

  // Descriptions of pictures, videos and controls, for people who use a screen reader
  "Ritratto di una donna con gli occhi bassi, lunghi capelli biondi e cappotto scuro, vista attraverso un vetro rigato": ["Portrait of a woman with her eyes lowered, long blonde hair and a dark coat, seen through ribbed glass", "Portrait d’une femme aux yeux baissés, longs cheveux blonds et manteau sombre, vue à travers un verre cannelé", "Porträt einer Frau mit gesenktem Blick, langem blondem Haar und dunklem Mantel, durch geriffeltes Glas gesehen"],
  "Bottiglia di Riad Old Tom Gin": ["Bottle of Riad Old Tom Gin", "Bouteille de Riad Old Tom Gin", "Flasche Riad Old Tom Gin"],
  "Sagoma di un cantante al microfono contro una luce arancione": ["Silhouette of a singer at the microphone against orange light", "Silhouette d’un chanteur au micro devant une lumière orange", "Silhouette eines Sängers am Mikrofon vor orangefarbenem Licht"],
  "Persone che parlano intorno a un tavolo": ["People talking around a table", "Des personnes discutent autour d’une table", "Menschen im Gespräch an einem Tisch"],
  "Chiello canta sotto luci rosse e bianche": ["Chiello singing under red and white lights", "Chiello chante sous des lumières rouges et blanches", "Chiello singt unter roten und weißen Lichtern"],
  "Chiello canta piegato in avanti, luci rosse e bianche alle sue spalle": ["Chiello leaning forward as he sings, red and white lights behind him", "Chiello chante penché en avant, lumières rouges et blanches derrière lui", "Chiello singt nach vorn gebeugt, hinter ihm rote und weiße Lichter"],
  "Chiello in piedi al centro del palco, tra luce rossa e fasci arancioni": ["Chiello standing centre stage in red light and orange beams", "Chiello debout au centre de la scène, lumière rouge et faisceaux orange", "Chiello steht in der Bühnenmitte in rotem Licht und orangefarbenen Strahlen"],
  "Sagoma di Chiello che tiene l’asta del microfono in luce gialla": ["Silhouette of Chiello holding the microphone stand in yellow light", "Silhouette de Chiello tenant le pied de micro dans une lumière jaune", "Silhouette von Chiello mit Mikrofonständer in gelbem Licht"],
  "Chiello al microfono con la chitarra, luce verde": ["Chiello at the microphone with a guitar, green light", "Chiello au micro avec une guitare, lumière verte", "Chiello mit Gitarre am Mikrofon, grünes Licht"],
  "Chiello suona la chitarra elettrica, luce verde": ["Chiello playing electric guitar, green light", "Chiello joue de la guitare électrique, lumière verte", "Chiello spielt E-Gitarre, grünes Licht"],
  "Primo piano di Chiello che canta, luce ciano": ["Close-up of Chiello singing, cyan light", "Gros plan de Chiello qui chante, lumière cyan", "Nahaufnahme von Chiello beim Singen, cyanfarbenes Licht"],
  "Chiello di profilo davanti al suo logo, luce azzurra": ["Chiello in profile in front of his logo, blue light", "Chiello de profil devant son logo, lumière bleue", "Chiello im Profil vor seinem Logo, blaues Licht"],
  "Chiello quasi al buio, luce blu intensa": ["Chiello in near darkness, deep blue light", "Chiello presque dans le noir, lumière bleu profond", "Chiello fast im Dunkeln, tiefblaues Licht"],
  "Chiello canta davanti al grande logo, luce viola": ["Chiello singing in front of the large logo, violet light", "Chiello chante devant le grand logo, lumière violette", "Chiello singt vor dem großen Logo, violettes Licht"],
  "Tananai sorride al microfono davanti a uno schermo rosso": ["Tananai smiling at the microphone in front of a red screen", "Tananai sourit au micro devant un écran rouge", "Tananai lächelt am Mikrofon vor einer roten Leinwand"],
  "Tananai canta con un braccio alzato, schermo colorato alle spalle": ["Tananai singing with one arm raised, colourful screen behind", "Tananai chante un bras levé, écran coloré derrière lui", "Tananai singt mit erhobenem Arm, dahinter eine bunte Leinwand"],
  "Tananai all’asta del microfono, scie di luce rossa sullo schermo": ["Tananai at the microphone stand, trails of red light on the screen", "Tananai au pied de micro, traînées de lumière rouge sur l’écran", "Tananai am Mikrofonständer, rote Lichtspuren auf der Leinwand"],
  "Tananai con la testa all’indietro sotto luci blu": ["Tananai with his head thrown back under blue lights", "Tananai la tête en arrière sous des lumières bleues", "Tananai mit zurückgeworfenem Kopf unter blauen Lichtern"],
  "Tananai canta davanti a una griglia di luci blu": ["Tananai singing in front of a grid of blue lights", "Tananai chante devant une grille de lumières bleues", "Tananai singt vor einem Raster aus blauen Lichtern"],
  "Primo piano di Tananai al microfono su fondo nero": ["Close-up of Tananai at the microphone on black", "Gros plan de Tananai au micro sur fond noir", "Nahaufnahme von Tananai am Mikrofon vor Schwarz"],
  "Tananai chino sul microfono, lampi rossi e gialli alle spalle": ["Tananai bent over the microphone, red and yellow flashes behind", "Tananai penché sur le micro, éclats rouges et jaunes derrière lui", "Tananai über das Mikrofon gebeugt, dahinter rote und gelbe Blitze"],
  "Tananai di profilo, canta con un braccio alzato": ["Tananai in profile, singing with one arm raised", "Tananai de profil, chante un bras levé", "Tananai im Profil, singt mit erhobenem Arm"],
  "Tananai abbraccia un musicista sul palco": ["Tananai hugging a musician on stage", "Tananai enlace un musicien sur scène", "Tananai umarmt auf der Bühne einen Musiker"],
  "Ragazzo in camicia chiara contro un muro ocra": ["Young man in a pale shirt against an ochre wall", "Jeune homme en chemise claire devant un mur ocre", "Junger Mann in hellem Hemd vor einer ockerfarbenen Wand"],
  "Ragazzo in camicia chiara con colletto scuro contro un muro ocra": ["Young man in a pale shirt with a dark collar against an ochre wall", "Jeune homme en chemise claire à col sombre devant un mur ocre", "Junger Mann in hellem Hemd mit dunklem Kragen vor einer ockerfarbenen Wand"],
  "Donna in cappotto bianco sotto un ombrello tra la folla": ["Woman in a white coat under an umbrella in the crowd", "Femme en manteau blanc sous un parapluie dans la foule", "Frau in weißem Mantel unter einem Regenschirm in der Menge"],
  "Due uomini con cappotto e occhiali, un fotografo dietro di loro": ["Two men in coats and glasses, a photographer behind them", "Deux hommes en manteau et lunettes, un photographe derrière eux", "Zwei Männer mit Mantel und Brille, hinter ihnen ein Fotograf"],
  "Ritratto in bianco e nero di un ragazzo con cappotto e berretto": ["Black and white portrait of a young man in a coat and beanie", "Portrait en noir et blanc d’un jeune homme en manteau et bonnet", "Schwarz-Weiß-Porträt eines jungen Mannes mit Mantel und Mütze"],
  "Lunghe trecce grigie su una giacca di pelle, viste da dietro": ["Long grey braids over a leather jacket, seen from behind", "Longues tresses grises sur une veste en cuir, vues de dos", "Lange graue Zöpfe über einer Lederjacke, von hinten gesehen"],
  "Ritratto di una donna con cappotto grigio e orecchini dorati": ["Portrait of a woman in a grey coat and gold earrings", "Portrait d’une femme en manteau gris et boucles d’oreilles dorées", "Porträt einer Frau mit grauem Mantel und goldenen Ohrringen"],
  "Donna con trecce e abito bianco tra la folla": ["Woman with braids and a white dress among the crowd", "Femme aux tresses et robe blanche dans la foule", "Frau mit Zöpfen und weißem Kleid in der Menge"],
  "Ragazzo con gilet di pelle marrone appoggiato a una transenna": ["Young man in a brown leather waistcoat leaning on a barrier", "Jeune homme en gilet de cuir marron appuyé sur une barrière", "Junger Mann in brauner Lederweste lehnt an einer Absperrung"],
  "Riad Dry Gin su pietra ambrata, ritagliato a forma di arco": ["Riad Dry Gin on amber stone, cut out in the shape of an arch", "Riad Dry Gin sur pierre ambrée, découpé en forme d’arche", "Riad Dry Gin auf bernsteinfarbenem Stein, als Bogen freigestellt"],
  "Le due bottiglie di gin Riad, scontornate": ["Both Riad gin bottles, cut out", "Les deux bouteilles de gin Riad, détourées", "Beide Riad-Gin-Flaschen, freigestellt"],
  "Riad Old Tom Gin su bianco": ["Riad Old Tom Gin on white", "Riad Old Tom Gin sur fond blanc", "Riad Old Tom Gin auf Weiß"],
  "Il relais dall’alto, circondato dai vigneti": ["The relais from above, surrounded by vineyards", "Le relais vu du ciel, entouré de vignes", "Das Relais von oben, umgeben von Weinbergen"],
  "Due ospiti a un tavolo a bordo piscina, colline sullo sfondo": ["Two guests at a table by the pool, hills behind", "Deux clients à une table au bord de la piscine, collines à l’arrière-plan", "Zwei Gäste an einem Tisch am Pool, dahinter Hügel"],
  "Donna con cappello di paglia a bordo piscina": ["Woman in a straw hat at the edge of the pool", "Femme au chapeau de paille au bord de la piscine", "Frau mit Strohhut am Beckenrand"],
  "Il relais tra le viti, incorniciato dalle foglie": ["The relais among the vines, framed by leaves", "Le relais au milieu des vignes, encadré de feuilles", "Das Relais zwischen den Reben, von Blättern gerahmt"],
  "Suite con letto a baldacchino e travi bianche": ["Suite with a four-poster bed and white beams", "Suite avec lit à baldaquin et poutres blanches", "Suite mit Himmelbett und weißen Balken"],
  "Junior suite con letto verde e carta da parati toile": ["Junior suite with a green bed and toile wallpaper", "Junior suite avec lit vert et papier peint en toile de Jouy", "Juniorsuite mit grünem Bett und Toile-Tapete"],
  "Poltrona e lampada accanto alla finestra": ["Armchair and lamp beside the window", "Fauteuil et lampe près de la fenêtre", "Sessel und Lampe am Fenster"],
  "Lisily, video integrale": ["Lisily, full video", "Lisily, vidéo intégrale", "Lisily, lange Fassung"],
  "Lisily, video verticale": ["Lisily, vertical video", "Lisily, vidéo verticale", "Lisily, vertikales Video"],
  "Lisily, video breve": ["Lisily, short video", "Lisily, vidéo courte", "Lisily, Kurzfassung"],
  "Enafroid Group, video aziendale": ["Enafroid Group, company film", "Enafroid Group, film d’entreprise", "Enafroid Group, Unternehmensfilm"],
  "Navigazione del sito di Enafroid Group, senza audio": ["Browsing the Enafroid Group website, no sound", "Navigation sur le site d’Enafroid Group, sans son", "Rundgang durch die Website der Enafroid Group, ohne Ton"],
  "Reel di GD Agency, senza audio": ["GD Agency reel, no sound", "Reel de GD Agency, sans son", "Reel von GD Agency, ohne Ton"],
  "Foto ingrandita": ["Enlarged photo", "Photo agrandie", "Vergrößertes Foto"],
  "Foto precedente": ["Previous photo", "Photo précédente", "Vorheriges Foto"],
  "Foto successiva": ["Next photo", "Photo suivante", "Nächstes Foto"],

  // Talent pages
  "I talent di GD Agency, Milano: foto, misure e disponibilità.": ["GD Agency’s talent in Milan: photos, measurements and availability.", "Les talents de GD Agency, à Milan\u00a0: photos, mensurations et disponibilités.", "Die Talents von GD Agency, Mailand: Fotos, Maße und Verfügbarkeit."],
  "Area talent": ["Talent login", "Espace talents", "Talent-Login"],
  "I nostri talent": ["Our Talent", "Nos talents", "Unsere Talents"],
  "Tutti i talent": ["All talent", "Tous les talents", "Alle Talents"],
  "Chiedi la disponibilità": ["Check availability", "Demander ses disponibilités", "Verfügbarkeit anfragen"],
  "I primi portfolio arrivano presto.": ["The first portfolios are on their way.", "Les premiers portfolios arrivent bientôt.", "Die ersten Portfolios folgen in Kürze."],
  "Questo portfolio non è online": ["This portfolio isn’t online", "Ce portfolio n’est pas en ligne", "Dieses Portfolio ist nicht online"],
  "Forse il link è vecchio, o la pagina è in aggiornamento.": ["The link may be old, or the page is being updated.", "Le lien est peut-être ancien, ou la page est en cours de mise à jour.", "Vielleicht ist der Link veraltet, oder die Seite wird gerade überarbeitet."],
  "I portfolio non si caricano. Riprova tra poco.": ["The portfolios won’t load. Please try again shortly.", "Les portfolios ne s’affichent pas. Réessayez dans un instant.", "Die Portfolios lassen sich nicht laden. Bitte versuchen Sie es gleich noch einmal."],
  "Altezza": ["Height", "Taille", "Größe"],
  "Petto": ["Bust", "Tour de poitrine", "Brust"],
  "Vita": ["Waist", "Tour de taille", "Taille"],
  "Fianchi": ["Hips", "Tour de hanches", "Hüfte"],
  "Taglia": ["Clothing size", "Confection", "Konfektion"],
  "Scarpe": ["Shoes (EU)", "Pointure", "Schuhe"],
  "Capelli": ["Hair", "Cheveux", "Haare"],
  "Occhi": ["Eyes", "Yeux", "Augen"],
  "Lingue": ["Languages", "Langues", "Sprachen"],
  "Città": ["City", "Ville", "Stadt"],
  "Biondi": ["Blonde", "Blonds", "Blond"],
  "Castani": ["Brown", "Châtains", "Braun"],
  "Neri": ["Black", "Noirs", "Schwarz"],
  "Rossi": ["Red", "Roux", "Rot"],
  "Grigi": ["Grey", "Gris", "Grau"],
  "Rasati": ["Shaved", "Rasés", "Rasiert"],
  "Altro colore": ["Other colour", "Autre couleur", "Andere Farbe"],
  "Azzurri": ["Blue", "Bleus", "Blau"],
  "Verdi": ["Green", "Verts", "Grün"],
  "Nocciola": ["Hazel", "Noisette", "Haselnuss"],
  "Marroni": ["Brown", "Marron", "Braun"],
};
const say = text => WORDS[text]?.[['en', 'fr', 'de'].indexOf(document.documentElement.lang)] ?? text;

const italian = new WeakMap();   // what each text and attribute said in Italian
const translate = (root = document.documentElement) => {
  const swap = (node, name, now, put) => {
    if (!italian.has(node)) italian.set(node, {});
    const was = italian.get(node)[name] ??= now;
    const key = was.trim().replace(/\s+/g, ' ');
    const word = say(key);
    put(word === key ? was : was.replace(/^(\s*)[^]*?(\s*)$/, (_, a, b) => a + word + b));
  };
  const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; n = texts.nextNode();) if (!n.parentElement.closest('script, style, noscript, [translate=no]')) swap(n, 'text', n.nodeValue, v => { n.nodeValue = v; });
  for (const name of ['alt', 'aria-label', 'content']) {
    for (const el of root.querySelectorAll(name === 'content' ? 'meta[name=description]' : `[${name}]:not(#zoom img, [translate=no])`)) {
      swap(el, name, el.getAttribute(name), v => el.setAttribute(name, v));
    }
  }
};

const setLang = lang => {
  document.documentElement.lang = lang;
  try { localStorage.setItem('gd-lang', lang); } catch {}
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) { url.searchParams.set('lang', lang); history.replaceState(history.state, '', url); }
  translate();
};

/* The language buttons, in the bar and in the phone menu. Each page calls this once it is built. */
const startLangs = () => {
  const flags = [...document.querySelectorAll('[data-lang]')];
  const mark = () => { for (const b of flags) b.setAttribute('aria-pressed', b.dataset.lang === document.documentElement.lang); };
  for (const b of flags) b.addEventListener('click', () => { setLang(b.dataset.lang); mark(); });
  translate();
  mark();
  document.documentElement.classList.remove('wait');
};
