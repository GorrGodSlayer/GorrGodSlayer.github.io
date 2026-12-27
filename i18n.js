/* Site languages. The English text lives in index.html; this file holds the other three:
     "English text": ["Italian", "French", "German"]
   Each language is written on its own, not word for word, so the lines need not match exactly.
   If you change an English text in index.html, change it here too, or that line stays in English.
   The motto "All ready, just enjoy" is left out on purpose: it stays in English everywhere.
   \u00a0 is a space that never breaks across lines (French puts one before : ? !). */
const WORDS = {
  // Bar and menu
  "Skip to the work": ["Vai ai lavori", "Aller aux réalisations", "Zu den Projekten"],
  "GD Agency, home": ["GD Agency, inizio pagina", "GD Agency, accueil", "GD Agency, Startseite"],
  "Main": ["Principale", "Principale", "Hauptnavigation"],
  "Language": ["Lingua", "Langue", "Sprache"],
  "Home": ["Home", "Accueil", "Start"],
  "Work": ["Lavori", "Réalisations", "Projekte"],
  "About": ["Chi siamo", "L’agence", "Agentur"],
  "Services": ["Servizi", "Services", "Leistungen"],
  "Talent": ["Talent", "Talents", "Talents"],
  "Location": ["Dove siamo", "Nous trouver", "Standort"],
  "Contact": ["Contatti", "Contact", "Kontakt"],
  "Menu": ["Menu", "Menu", "Menü"],
  "Close": ["Chiudi", "Fermer", "Schließen"],

  // Opening screen and statement
  "Creative strategy that drives results": ["Creatività che porta risultati", "La création au service des résultats", "Kreative Ideen, die wirken"],
  "At GD Agency, strategy meets design to help brands grow with confidence.": ["In GD Agency uniamo strategia e design per far crescere i brand.", "Chez GD Agency, nous allions stratégie et design pour faire grandir les marques.", "Bei GD Agency verbinden wir Strategie und Design, damit Marken wachsen können."],

  // Services ("Collaborative" and "Process" are two lines of one title)
  "Our Services": ["I nostri servizi", "Nos services", "Was wir machen"],
  "Photography, video and websites for events, products and companies.": ["Foto, video e siti web per eventi, prodotti e aziende.", "Photo, vidéo et sites web pour vos événements, vos produits et votre entreprise.", "Fotos, Videos und Websites für Events, Produkte und Unternehmen."],
  "eCommerce": ["E-commerce", "E-commerce", "E-Commerce"],
  "Video": ["Video", "Vidéo", "Video"],
  "Collaborative": ["Un lavoro", "Un travail", "Echte"],
  "Process": ["di squadra", "d’équipe", "Teamarbeit"],

  // Work
  "Selected Work": ["I nostri lavori", "Nos réalisations", "Ausgewählte Projekte"],
  "Concert photography": ["Foto live", "Photo de concert", "Konzertfotografie"],
  "Street style": ["Street style", "Street style", "Street Style"],
  "Product photography": ["Still life", "Photo produit", "Produktfotografie"],
  "Corporate film": ["Video aziendale", "Film d’entreprise", "Imagefilm"],
  "Event video": ["Video dell’evento", "Vidéo événementielle", "Eventvideo"],
  "Hotel photography": ["Foto per hotel", "Photo hôtelière", "Hotelfotografie"],
  "Website": ["Sito web", "Site web", "Website"],

  // Contact
  "Tell us about your project": ["Raccontaci il tuo progetto", "Parlez-nous de votre projet", "Was haben Sie vor?"],
  "What do you need?": ["Cosa ti serve?", "De quoi avez-vous besoin\u00a0?", "Worum geht es?"],
  "Photography": ["Foto", "Photo", "Foto"],
  "Name": ["Nome", "Nom", "Name"],
  "When": ["Quando", "Date", "Termin"],
  "Where": ["Dove", "Lieu", "Ort"],
  "Message": ["Messaggio", "Message", "Nachricht"],
  "Email us": ["Scrivici", "Nous écrire", "E-Mail schreiben"],
  "Your email app opens with the message ready to send.": ["Si apre la tua app di posta con il messaggio già pronto.", "Votre messagerie s’ouvre avec le message déjà prêt.", "Ihr E-Mail-Programm öffnet sich mit der fertigen Nachricht."],
  "If your email app didn’t open, write to": ["Se l’app di posta non si è aperta, scrivici a", "Si votre messagerie ne s’est pas ouverte, écrivez-nous à", "Falls sich nichts geöffnet hat, schreiben Sie uns an"],
  "GD Agency’s email address is missing: add it in config.js.": ["Manca l’indirizzo email di GD Agency: inseriscilo in config.js.", "L’adresse e-mail de GD Agency est manquante\u00a0: ajoutez-la dans config.js.", "Die E-Mail-Adresse von GD Agency fehlt: bitte in config.js eintragen."],
  "New project": ["Nuovo progetto", "Nouveau projet", "Projektanfrage"],
  "Email": ["Email", "E-mail", "E-Mail"],
  "Phone": ["Telefono", "Téléphone", "Telefon"],
  "coming soon": ["in arrivo", "à venir", "folgt in Kürze"],

  // Closing screen ("Art Direction +" and "Brand Design" are two lines of one title)
  "Play reel": ["Guarda lo showreel", "Voir le showreel", "Showreel ansehen"],
  "Based in Milan": ["Siamo a Milano", "Basée à Milan", "In Mailand zu Hause"],
  "Art Direction +": ["Art Direction +", "Direction artistique +", "Art Direction +"],
  "Brand Design": ["Brand Design", "Identité de marque", "Markendesign"],
  "VAT no.": ["P. IVA", "N° de TVA", "USt-IdNr."],
  "Back to top": ["Torna su", "Haut de page", "Nach oben"],

  // Project pages
  "Live on stage, from red to violet.": ["Live sul palco, dal rosso al viola.", "Sur scène, du rouge au violet.", "Live auf der Bühne, von Rot bis Violett."],
  "Live on stage: close-ups, lights and a hug.": ["Live sul palco: primi piani, luci e un abbraccio.", "Sur scène\u00a0: gros plans, lumières et une accolade.", "Live auf der Bühne: Nahaufnahmen, Licht und eine Umarmung."],
  "Street style among guests, photographers and umbrellas.": ["Street style tra invitati, fotografi e ombrelli.", "Street style entre invités, photographes et parapluies.", "Street Style zwischen Gästen, Fotografen und Regenschirmen."],
  "Street style in daylight: faces, fabrics and details.": ["Street style alla luce del giorno: volti, tessuti, dettagli.", "Street style en lumière naturelle\u00a0: visages, matières, détails.", "Street Style bei Tageslicht: Gesichter, Stoffe, Details."],
  "A company event with a presentation, a talk and live cooking. In three versions: full, short and vertical.": ["Un evento aziendale tra presentazione, talk e show cooking. In tre versioni: lunga, breve e verticale.", "Un événement d’entreprise avec présentation, échanges et cuisine en direct. En trois versions\u00a0: longue, courte et verticale.", "Ein Firmenevent mit Präsentation, Talk und Live-Cooking. In drei Fassungen: lang, kurz und im Hochformat."],
  "Full version, 1 min 18 s": ["Versione lunga, 1 min 18 s", "Version longue, 1 min 18 s", "Langfassung, 1:18 Min."],
  "Vertical version, 39 s": ["Versione verticale, 39 s", "Version verticale, 39 s", "Hochformat, 39 Sek."],
  "Short version, 42 s": ["Versione breve, 42 s", "Version courte, 42 s", "Kurzfassung, 42 Sek."],
  "Two gins, Old Tom and Dry: on stone, on white and cut out.": ["Due gin, Old Tom e Dry: su pietra, su fondo bianco e scontornati.", "Deux gins, Old Tom et Dry\u00a0: sur pierre, sur fond blanc et détourés.", "Zwei Gins, Old Tom und Dry: auf Stein, auf Weiß und freigestellt."],
  "Inside an air conditioning and refrigeration company: the workshop, the technical office and the headquarters.": ["Dentro un’azienda di climatizzazione e refrigerazione: l’officina, l’ufficio tecnico e la sede.", "Dans les coulisses d’une entreprise de climatisation et de réfrigération\u00a0: l’atelier, le bureau d’études et le siège.", "Einblick in ein Unternehmen für Klima- und Kältetechnik: Werkstatt, Planung und Firmensitz."],
  "Rooms, pool and vineyards, from the ground and from the air.": ["Camere, piscina e vigneti, visti da terra e dall’alto.", "Les chambres, la piscine et les vignes, au sol et vues du ciel.", "Zimmer, Pool und Weinberge, am Boden und aus der Luft."],
  "The group’s history, products, references and support, all in one place.": ["Storia, prodotti, referenze e assistenza: tutto il gruppo in un solo sito.", "L’histoire du groupe, ses produits, ses références et son assistance, réunis sur un seul site.", "Geschichte, Produkte, Referenzen und Support der Gruppe auf einer Website."],

  // Page description for search engines
  "GD Agency, Milan. Photography, video and websites for events, products and companies.": ["GD Agency, Milano. Foto, video e siti web per eventi, prodotti e aziende.", "GD Agency, à Milan. Photo, vidéo et sites web pour les événements, les produits et les entreprises.", "GD Agency, Mailand. Fotos, Videos und Websites für Events, Produkte und Unternehmen."],

  // Descriptions of pictures, videos and controls, for people who use a screen reader
  "Portrait of a woman with her eyes lowered, long blonde hair and a dark coat, seen through ribbed glass": ["Ritratto di una donna con gli occhi bassi, lunghi capelli biondi e cappotto scuro, vista attraverso un vetro rigato", "Portrait d’une femme aux yeux baissés, longs cheveux blonds et manteau sombre, vue à travers un verre cannelé", "Porträt einer Frau mit gesenktem Blick, langem blondem Haar und dunklem Mantel, durch geriffeltes Glas gesehen"],
  "Bottle of Riad Old Tom Gin": ["Bottiglia di Riad Old Tom Gin", "Bouteille de Riad Old Tom Gin", "Flasche Riad Old Tom Gin"],
  "Silhouette of a singer at the microphone against orange light": ["Sagoma di un cantante al microfono contro una luce arancione", "Silhouette d’un chanteur au micro devant une lumière orange", "Silhouette eines Sängers am Mikrofon vor orangefarbenem Licht"],
  "People talking around a table": ["Persone che parlano intorno a un tavolo", "Des personnes discutent autour d’une table", "Menschen im Gespräch an einem Tisch"],
  "Chiello singing under red and white lights": ["Chiello canta sotto luci rosse e bianche", "Chiello chante sous des lumières rouges et blanches", "Chiello singt unter roten und weißen Lichtern"],
  "Chiello leaning forward as he sings, red and white lights behind him": ["Chiello canta piegato in avanti, luci rosse e bianche alle sue spalle", "Chiello chante penché en avant, lumières rouges et blanches derrière lui", "Chiello singt nach vorn gebeugt, hinter ihm rote und weiße Lichter"],
  "Chiello standing centre stage in red light and orange beams": ["Chiello in piedi al centro del palco, tra luce rossa e fasci arancioni", "Chiello debout au centre de la scène, lumière rouge et faisceaux orange", "Chiello steht in der Bühnenmitte in rotem Licht und orangefarbenen Strahlen"],
  "Silhouette of Chiello holding the microphone stand in yellow light": ["Sagoma di Chiello che tiene l’asta del microfono in luce gialla", "Silhouette de Chiello tenant le pied de micro dans une lumière jaune", "Silhouette von Chiello mit Mikrofonständer in gelbem Licht"],
  "Chiello at the microphone with a guitar, green light": ["Chiello al microfono con la chitarra, luce verde", "Chiello au micro avec une guitare, lumière verte", "Chiello mit Gitarre am Mikrofon, grünes Licht"],
  "Chiello playing electric guitar, green light": ["Chiello suona la chitarra elettrica, luce verde", "Chiello joue de la guitare électrique, lumière verte", "Chiello spielt E-Gitarre, grünes Licht"],
  "Close-up of Chiello singing, cyan light": ["Primo piano di Chiello che canta, luce ciano", "Gros plan de Chiello qui chante, lumière cyan", "Nahaufnahme von Chiello beim Singen, cyanfarbenes Licht"],
  "Chiello in profile in front of his logo, blue light": ["Chiello di profilo davanti al suo logo, luce azzurra", "Chiello de profil devant son logo, lumière bleue", "Chiello im Profil vor seinem Logo, blaues Licht"],
  "Chiello in near darkness, deep blue light": ["Chiello quasi al buio, luce blu intensa", "Chiello presque dans le noir, lumière bleu profond", "Chiello fast im Dunkeln, tiefblaues Licht"],
  "Chiello singing in front of the large logo, violet light": ["Chiello canta davanti al grande logo, luce viola", "Chiello chante devant le grand logo, lumière violette", "Chiello singt vor dem großen Logo, violettes Licht"],
  "Tananai smiling at the microphone in front of a red screen": ["Tananai sorride al microfono davanti a uno schermo rosso", "Tananai sourit au micro devant un écran rouge", "Tananai lächelt am Mikrofon vor einer roten Leinwand"],
  "Tananai singing with one arm raised, colourful screen behind": ["Tananai canta con un braccio alzato, schermo colorato alle spalle", "Tananai chante un bras levé, écran coloré derrière lui", "Tananai singt mit erhobenem Arm, dahinter eine bunte Leinwand"],
  "Tananai at the microphone stand, trails of red light on the screen": ["Tananai all’asta del microfono, scie di luce rossa sullo schermo", "Tananai au pied de micro, traînées de lumière rouge sur l’écran", "Tananai am Mikrofonständer, rote Lichtspuren auf der Leinwand"],
  "Tananai with his head thrown back under blue lights": ["Tananai con la testa all’indietro sotto luci blu", "Tananai la tête en arrière sous des lumières bleues", "Tananai mit zurückgeworfenem Kopf unter blauen Lichtern"],
  "Tananai singing in front of a grid of blue lights": ["Tananai canta davanti a una griglia di luci blu", "Tananai chante devant une grille de lumières bleues", "Tananai singt vor einem Raster aus blauen Lichtern"],
  "Close-up of Tananai at the microphone on black": ["Primo piano di Tananai al microfono su fondo nero", "Gros plan de Tananai au micro sur fond noir", "Nahaufnahme von Tananai am Mikrofon vor Schwarz"],
  "Tananai bent over the microphone, red and yellow flashes behind": ["Tananai chino sul microfono, lampi rossi e gialli alle spalle", "Tananai penché sur le micro, éclats rouges et jaunes derrière lui", "Tananai über das Mikrofon gebeugt, dahinter rote und gelbe Blitze"],
  "Tananai in profile, singing with one arm raised": ["Tananai di profilo, canta con un braccio alzato", "Tananai de profil, chante un bras levé", "Tananai im Profil, singt mit erhobenem Arm"],
  "Tananai hugging a musician on stage": ["Tananai abbraccia un musicista sul palco", "Tananai enlace un musicien sur scène", "Tananai umarmt auf der Bühne einen Musiker"],
  "Young man in a pale shirt against an ochre wall": ["Ragazzo in camicia chiara contro un muro ocra", "Jeune homme en chemise claire devant un mur ocre", "Junger Mann in hellem Hemd vor einer ockerfarbenen Wand"],
  "Young man in a pale shirt with a dark collar against an ochre wall": ["Ragazzo in camicia chiara con colletto scuro contro un muro ocra", "Jeune homme en chemise claire à col sombre devant un mur ocre", "Junger Mann in hellem Hemd mit dunklem Kragen vor einer ockerfarbenen Wand"],
  "Woman in a white coat under an umbrella in the crowd": ["Donna in cappotto bianco sotto un ombrello tra la folla", "Femme en manteau blanc sous un parapluie dans la foule", "Frau in weißem Mantel unter einem Regenschirm in der Menge"],
  "Two men in coats and glasses, a photographer behind them": ["Due uomini con cappotto e occhiali, un fotografo dietro di loro", "Deux hommes en manteau et lunettes, un photographe derrière eux", "Zwei Männer mit Mantel und Brille, hinter ihnen ein Fotograf"],
  "Black and white portrait of a young man in a coat and beanie": ["Ritratto in bianco e nero di un ragazzo con cappotto e berretto", "Portrait en noir et blanc d’un jeune homme en manteau et bonnet", "Schwarz-Weiß-Porträt eines jungen Mannes mit Mantel und Mütze"],
  "Long grey braids over a leather jacket, seen from behind": ["Lunghe trecce grigie su una giacca di pelle, viste da dietro", "Longues tresses grises sur une veste en cuir, vues de dos", "Lange graue Zöpfe über einer Lederjacke, von hinten gesehen"],
  "Portrait of a woman in a grey coat and gold earrings": ["Ritratto di una donna con cappotto grigio e orecchini dorati", "Portrait d’une femme en manteau gris et boucles d’oreilles dorées", "Porträt einer Frau mit grauem Mantel und goldenen Ohrringen"],
  "Woman with braids and a white dress among the crowd": ["Donna con trecce e abito bianco tra la folla", "Femme aux tresses et robe blanche dans la foule", "Frau mit Zöpfen und weißem Kleid in der Menge"],
  "Young man in a brown leather waistcoat leaning on a barrier": ["Ragazzo con gilet di pelle marrone appoggiato a una transenna", "Jeune homme en gilet de cuir marron appuyé sur une barrière", "Junger Mann in brauner Lederweste lehnt an einer Absperrung"],
  "Riad Dry Gin on amber stone, cut out in the shape of an arch": ["Riad Dry Gin su pietra ambrata, ritagliato a forma di arco", "Riad Dry Gin sur pierre ambrée, découpé en forme d’arche", "Riad Dry Gin auf bernsteinfarbenem Stein, als Bogen freigestellt"],
  "Both Riad gin bottles, cut out": ["Le due bottiglie di gin Riad, scontornate", "Les deux bouteilles de gin Riad, détourées", "Beide Riad-Gin-Flaschen, freigestellt"],
  "Riad Old Tom Gin on white": ["Riad Old Tom Gin su bianco", "Riad Old Tom Gin sur fond blanc", "Riad Old Tom Gin auf Weiß"],
  "The relais from above, surrounded by vineyards": ["Il relais dall’alto, circondato dai vigneti", "Le relais vu du ciel, entouré de vignes", "Das Relais von oben, umgeben von Weinbergen"],
  "Two guests at a table by the pool, hills behind": ["Due ospiti a un tavolo a bordo piscina, colline sullo sfondo", "Deux clients à une table au bord de la piscine, collines à l’arrière-plan", "Zwei Gäste an einem Tisch am Pool, dahinter Hügel"],
  "Woman in a straw hat at the edge of the pool": ["Donna con cappello di paglia a bordo piscina", "Femme au chapeau de paille au bord de la piscine", "Frau mit Strohhut am Beckenrand"],
  "The relais among the vines, framed by leaves": ["Il relais tra le viti, incorniciato dalle foglie", "Le relais au milieu des vignes, encadré de feuilles", "Das Relais zwischen den Reben, von Blättern gerahmt"],
  "Suite with a four-poster bed and white beams": ["Suite con letto a baldacchino e travi bianche", "Suite avec lit à baldaquin et poutres blanches", "Suite mit Himmelbett und weißen Balken"],
  "Junior suite with a green bed and toile wallpaper": ["Junior suite con letto verde e carta da parati toile", "Junior suite avec lit vert et papier peint en toile de Jouy", "Juniorsuite mit grünem Bett und Toile-Tapete"],
  "Armchair and lamp beside the window": ["Poltrona e lampada accanto alla finestra", "Fauteuil et lampe près de la fenêtre", "Sessel und Lampe am Fenster"],
  "Lisily, full video": ["Lisily, video integrale", "Lisily, vidéo intégrale", "Lisily, lange Fassung"],
  "Lisily, vertical video": ["Lisily, video verticale", "Lisily, vidéo verticale", "Lisily, vertikales Video"],
  "Lisily, short video": ["Lisily, video breve", "Lisily, vidéo courte", "Lisily, Kurzfassung"],
  "Enafroid Group, company film": ["Enafroid Group, video aziendale", "Enafroid Group, film d’entreprise", "Enafroid Group, Unternehmensfilm"],
  "Browsing the Enafroid Group website, no sound": ["Navigazione del sito di Enafroid Group, senza audio", "Navigation sur le site d’Enafroid Group, sans son", "Rundgang durch die Website der Enafroid Group, ohne Ton"],
  "GD Agency reel, no sound": ["Reel di GD Agency, senza audio", "Reel de GD Agency, sans son", "Reel von GD Agency, ohne Ton"],
  "Enlarged photo": ["Foto ingrandita", "Photo agrandie", "Vergrößertes Foto"],
  "Previous photo": ["Foto precedente", "Photo précédente", "Vorheriges Foto"],
  "Next photo": ["Foto successiva", "Photo suivante", "Nächstes Foto"]
};

/* The current language is <html lang>, chosen by the small script at the top of index.html */
const say = text => WORDS[text]?.[['it', 'fr', 'de'].indexOf(document.documentElement.lang)] ?? text;

const english = new WeakMap();   // what each text and attribute said in English
const translate = (root = document.documentElement) => {
  const swap = (node, name, now, put) => {
    if (!english.has(node)) english.set(node, {});
    const was = english.get(node)[name] ??= now;
    const key = was.trim().replace(/\s+/g, ' ');
    const word = say(key);
    put(word === key ? was : was.replace(/^(\s*)[^]*?(\s*)$/, (_, a, b) => a + word + b));
  };
  const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; n = texts.nextNode();) if (!n.parentElement.closest('script, style, noscript')) swap(n, 'text', n.nodeValue, v => { n.nodeValue = v; });
  for (const name of ['alt', 'aria-label', 'content']) {
    for (const el of root.querySelectorAll(name === 'content' ? 'meta[name=description]' : `[${name}]:not(#zoom img)`)) {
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
