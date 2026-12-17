/* La greffe de la maquette « Chercher une situation seule ».
 *
 * Chaque page de ce dossier est le rendu réel d'un écran de l'application, figé : la Communauté et
 * cinq séances. Ce script y ajoute ce que propose l'étude.
 *
 * La version proposée : la page s'ouvre déjà réglée. Sous l'en-tête de l'application, une barre
 * porte les choix, dans l'ordre où ils se font : ce qu'on cherche (« Séances complètes » ou
 * « Situations »), pour quelles équipes (celles du coach, déjà cochées, dans la fenêtre « Catégorie
 * et niveau » de l'application), quelle phase de jeu (les tuiles de l'application, avec leurs
 * pictogrammes). Le type de situation, ou le dispositif, vient après, au bout du titre de ce
 * qu'on trouve ; au téléphone, il est la dernière étape de la barre. L'entrée dans les situations
 * demande d'abord la phase, sur ces tuiles en très grand ; la réponse donnée, elles reprennent
 * leur place dans la barre (au téléphone, l'étape de la phase les rouvre). Le niveau ne cache
 * rien : celui des équipes passe devant. Vient ensuite le rayon du groupe mis
 * en avant, en grand, puis ce qu'on trouve. En mode Situations, c'est une grille sans pages : une
 * situation touchée s'ouvre à côté, en entier, là où il y a la largeur, et sur tout l'écran au
 * téléphone, où l'on passe de l'une à l'autre d'un geste. Son cœur la range dans les favoris, qui
 * se retrouvent d'un bouton. Un toucher de plus l'ouvre dans Présenter, relevé lui aussi dans
 * l'application, d'où on la copie, d'où l'on ouvre sa séance et d'où l'on passe à la suivante.
 *
 * Les cinq autres affichages, que le cadre de la maquette fait comparer, gardent la première idée :
 * sous les tuiles des phases, une rangée où l'on choisit entre les séances complètes et un type de
 * situation, et les situations par pages : des fiches, une liste avec la fiche à côté, un mur de
 * schémas, des cartes qui ne portent que le thème de la séance, ses catégories et le schéma, et la
 * fiche complète.
 *
 * Les séances (`donnees.js`) empruntent la carte et la page d'une des cinq séances figées, et les
 * écrans Présenter relevés (`presenter-*.js`) ; toutes prennent le thème, l'objectif, les
 * situations, les textes et les schémas que leur donnent les données. La Communauté y a sa taille
 * réelle : chaque catégorie ne garde que sa part des séances. L'état est gardé dans le navigateur ;
 * rien n'est envoyé.
 */
(() => {
  const moi = document.currentScript;
  const PAGE = moi.dataset.page, TAILLE = moi.dataset.taille;
  /* La Communauté à sa taille réelle : 231 séances, un niveau sur une séance sur cinq, et une
     vingtaine de séances du Comité, toutes chez les jeunes. Les données en proposent davantage :
     chaque catégorie n'en garde que sa part. */
  const PART = { U9: 1, U11: 16, U13: 50, U15: 26, U18: 42, Seniors: 96 };
  const rangFixe = (cle) => [...cle].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7); // le même d'une page à l'autre
  const parts = {};
  const SEANCES = window.MQ_SEANCES.filter((s) => { const c = s.categories[0]; parts[c] = (parts[c] ?? 0) + 1; return parts[c] <= (PART[c] ?? 0); });
  for (const s of SEANCES) {
    if (rangFixe(s.cle) % 9 >= 2) s.niveau = '';
    s.groupe = ['U9', 'U11', 'U13'].includes(s.categories[0]) && rangFixe(s.cle) % 3 === 1 ? 'comite' : null;
  }
  const CLE = 'pac-mq-situation-seule-archive';
  const noeud = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const echappe = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const svg = (chemins, classe = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${classe}" aria-hidden="true">${chemins}</svg>`;
  const COPIE = '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>';
  const nombreDe = (n) => n.toLocaleString('fr-FR');
  const pluriel = (n, mot) => `${nombreDe(n)} ${mot}${n > 1 ? 's' : ''}`;
  const deux = (n) => String(n).padStart(2, '0');
  /* Écrit dans un élément sans toucher à son icône : seul son dernier texte change. */
  const ecris = (element, texte) => {
    const ancien = [...element.childNodes].reverse().find((n) => n.nodeType === 3 && n.textContent.trim());
    if (ancien) ancien.textContent = texte; else element.append(texte);
  };

  /* Ce qu'on peut afficher : les types d'exercice de l'application, dans leur ordre, les deux duels réunis. */
  const TYPES = [
    { cle: 'echauffements', nom: 'Échauffements', types: ['Échauffement'] },
    { cle: 'duels', nom: 'Duels', types: ['Duel GB/T', 'Duel T/GB'] },
    { cle: 'evolutives', nom: 'Situations évolutives', types: ['Situation évolutive'] },
    { cle: 'jouees', nom: 'Situations évolutives jouées', types: ['Situation évolutive jouée'] },
    { cle: 'ateliers', nom: 'Ateliers', types: ['Atelier'] },
  ];
  const AFFICHABLE = Object.fromEntries(TYPES.map((t) => [t.cle, t]));
  const PHASES = { 'defense-placee': 'Défense placée', 'attaque-placee': 'Attaque placée', attaque: 'Attaque', 'repli-defensif': 'Repli défensif', 'grand-espace': 'Grand espace', defense: 'Défense' };
  const SECTIONS = ['a-faire', 'a-verifier', 'a-dire', 'evoluer']; // les rubriques d'une situation
  const rangDe = (seance, situation) => seance.situations.indexOf(situation) + 1;
  /* Où mène une séance : la page figée qu'elle emprunte, qui se réécrit à l'arrivée. */
  const adresse = (seance, situation) => `seance-${seance.source}-${TAILLE}.html#${seance.cle}${situation ? `/${rangDe(seance, situation)}` : ''}`;
  /* Le texte d'une situation est relevé sans l'habit de ses titres de rubrique : il reprend ici
     celui de l'écran où il s'écrit. */
  const habille = (html, enTetes) => html.replace(/<h1 data-section="([^"]*)">(.*?)<\/h1>/g, (tout, section, texte) => {
    if (!enTetes[section]) return tout;
    const h = noeud(enTetes[section]);
    (h.querySelector('.carte-titre-texte [data-node-view-content-react]') ?? h.querySelector('.carte-titre-texte') ?? h).textContent = texte;
    return h.outerHTML;
  });

  /* Les équipes du coach, telles qu'il les a déclarées dans son compte ; la page s'ouvre sur celles qu'il a cochées. */
  const cleEquipe = (e) => `${e.cat}.${e.niv}`;
  const MES_EQUIPES = [{ cat: 'U11', niv: 'Débutant' }, { cat: 'U13', niv: 'Débutant' }, { cat: 'U15', niv: 'Intermédiaire' }];
  /* La page montre la grille des situations. Au téléphone, « une par une » prend tout l'écran ; là où
     il y a la largeur, une situation s'ouvre à côté de la grille. */
  const VUE_DE_BASE = 'grille', LARGE = TAILLE !== 'tel';
  const depart = () => ({ situations: false, type: null, phase: null, mots: '', equipes: MES_EQUIPES, cochees: MES_EQUIPES.slice(0, 2).map(cleEquipe), categories: [], niveaux: [], source: null, dispositif: null, toutesPhases: false, demandePhase: false, premiere: false, copiee: null, affichage: 'pile', choisie: null, page: 1, pile: null, gardees: [], fiche: null, vue: VUE_DE_BASE });
  let etat = depart();
  try { etat = { ...etat, ...JSON.parse(sessionStorage.getItem(CLE) ?? '{}') }; } catch { /* état illisible : on repart de zéro */ }
  // une page qui s'ouvre ne prend pas tout l'écran d'elle-même : « une par une » retourne à la grille
  const rouvre = () => { if (etat.vue === 'pile') etat.vue = 'grille'; etat.demandePhase = false; };
  rouvre();
  /* L'état est gardé ici, et confié au cadre de la maquette, qui le rend à la page suivante. */
  const retiens = () => {
    try { sessionStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* sans mémoire : le cadre s'en souvient */ }
    if (repris && parent !== window) parent.postMessage({ mq: 'etat', etat }, '*');
  };
  // Tant que le cadre n'a pas redit où en est la maquette, la page ne lui confie rien : son premier dessin effacerait sa mémoire.
  let repris = false, redessine = () => {};
  addEventListener('message', (e) => {
    if (e.data === 'mq-recommence') { try { sessionStorage.removeItem(CLE); } catch { /* rien à effacer */ } location.replace(location.pathname); }
    else if (e.data === 'mq-premiere') { etat = { ...depart(), equipes: [], cochees: [], premiere: true }; redessine(); }
    else if (e.data?.mq === 'reprends') { etat = { ...etat, ...(e.data.etat ?? {}), affichage: e.data.affichage ?? etat.affichage }; rouvre(); repris = true; redessine(); }
  });

  function message(texte) {
    document.querySelector('.mq-message')?.remove();
    const m = noeud(`<div class="mq-message" role="status">${texte}</div>`);
    document.body.append(m);
    setTimeout(() => m.remove(), 4200);
  }

  // ====================================================================== une séance
  if (PAGE.startsWith('seance-')) {
    const [, cle, rang] = location.hash.match(/^#([gr]\d+)(?:\/(\d+))?$/) ?? [];
    const seance = SEANCES.find((s) => s.cle === cle);
    const retour = document.querySelector('a[aria-label="Retour aux entraînements"]');
    if (retour) retour.href = `communaute-${TAILLE}.html`;
    // la demande d'accord pour la mesure, figée avec la page, n'a rien à faire dans la maquette
    [...document.querySelectorAll('h2, h3, p')].find((e) => e.textContent.includes('Nous avons besoin de votre aide'))?.closest('[class*="fixed"]')?.remove();
    const blocs = [...document.querySelectorAll('[id^="situation-"]')];
    const copie = () => blocs.forEach((bloc) => bloc.querySelectorAll('button[aria-label="Copier"]').forEach((b) => b.addEventListener('click', () => {
      message('<b>Situation copiée</b>Elle se colle dans une de vos séances.');
    })));
    if (!seance) { copie(); return; } // ouverte sans passer par la Communauté : la page figée, telle quelle

    /* La page figée prend le thème, l'objectif, les repères et les situations de la séance. */
    const theme = document.querySelector('textarea[placeholder="Thème de la séance…"]');
    if (theme) {
      theme.value = seance.theme; theme.textContent = seance.theme;
      // là où le champ ne suit pas seul son texte, il prend la hauteur de son thème
      if (!CSS.supports('field-sizing', 'content')) {
        const ajuste = () => { theme.style.height = 'auto'; theme.style.height = `${theme.scrollHeight}px`; };
        document.fonts.ready.then(ajuste); addEventListener('resize', ajuste);
      }
    }
    [...document.querySelectorAll('li.font-serif.italic')].forEach((li, n) => { if (n) li.remove(); else ecris(li, seance.objectif); });
    const reperes = { Équipe: seance.categories.join(', ') + (seance.niveau ? ` · ${seance.niveau}` : ''), 'Phase de jeu': PHASES[seance.phase], Date: seance.dateEntiere, Durée: seance.duree, Effectif: String(seance.effectif), 'Dispositif / système': seance.dispositif ?? '—' };
    document.querySelectorAll('span').forEach((nom) => {
      const valeur = reperes[nom.textContent.trim()], cible = valeur && nom.parentElement.querySelector('span[class*="min-h-"]');
      if (cible) ecris(cible, valeur);
    });
    const signature = [...document.querySelectorAll('p')].find((p) => p.textContent.trim().startsWith('par '));
    if (signature) signature.textContent = `par ${seance.auteur}`;
    const enTetes = {};
    document.querySelectorAll('.tiptap h1[data-section]').forEach((h) => { enTetes[h.dataset.section] ??= h.outerHTML; });
    // la page figée a trois situations : elle en prend autant qu'en a la séance, son sommaire aussi
    const entrees = [...document.querySelectorAll('a[href^="#situation-"]')].map((a) => a.closest('.group') ?? a.parentElement);
    seance.situations.forEach((_, n) => {
      if (!blocs[n]) { blocs[n] = blocs[n - 1].cloneNode(true); blocs[n - 1].after(blocs[n]); }
      if (entrees.length && !entrees[n]) { entrees[n] = entrees[0].cloneNode(true); entrees[n - 1].after(entrees[n]); }
    });
    blocs.splice(seance.situations.length).forEach((bloc) => bloc.remove());
    entrees.splice(seance.situations.length).forEach((entree) => entree.remove());
    seance.situations.forEach((situation, n) => {
      const bloc = blocs[n], entree = entrees[n];
      bloc.id = `situation-${situation.id}`;
      const numero = bloc.querySelector('[data-slot="card-title"] span.tabular-nums');
      if (numero) numero.textContent = deux(n + 1);
      const titre = bloc.querySelector('textarea[placeholder="Titre de la situation"]');
      if (titre) { titre.value = situation.titre; titre.textContent = situation.titre; }
      const type = [...bloc.querySelectorAll('[data-slot="card-header"] span')].find((s) => s.className.includes('bg-primary/10'));
      if (type && situation.type) type.textContent = situation.type; else type?.remove();
      const image = bloc.querySelector('img[alt="Schéma"]');
      if (image && situation.image) { image.removeAttribute('width'); image.removeAttribute('height'); image.src = `schemas/${situation.image}`; }
      else image?.closest('ul')?.remove(); // une situation sans schéma
      const texte = bloc.querySelector('.tiptap');
      if (texte) texte.innerHTML = habille(situation.html, enTetes);
      if (!entree) return;
      const lien = entree.querySelector('a'), nom = lien.querySelector('.truncate'), rangLien = lien.querySelector('.tabular-nums'), motCle = entree.querySelector('span.uppercase');
      lien.setAttribute('href', `#situation-${situation.id}`);
      if (rangLien) rangLien.textContent = deux(n + 1);
      if (nom) nom.textContent = situation.titre;
      if (motCle) motCle.textContent = situation.type ? `#${situation.type}` : '';
    });
    const cible = rang ? blocs[Number(rang) - 1] : null;
    if (cible) { cible.classList.add('mq-cible'); cible.scrollIntoView({ block: 'start', behavior: 'instant' }); } else scrollTo({ top: 0, behavior: 'instant' });
    copie();
    return;
  }

  // ====================================================================== la Communauté
  const G = window.MQ_GABARITS, P = window.MQ_PRESENTER;
  const PAR_CLE = new Map(SEANCES.map((s) => [s.cle, s]));
  const resultats = document.querySelector('[data-testid="resultats-entrainements"]');
  const entete = resultats.firstElementChild, titre = entete.querySelector('h2'), nombre = entete.querySelector('p');
  const grille = entete.nextElementSibling, GRILLE = grille.className; // les séances gardent leur grille
  const pages = grille.nextElementSibling, listePages = pages.querySelector('[data-slot="pagination-content"]');
  /* La pagination de l'application : ses boutons servent de modèles. */
  const [PAGE_AVANT, PAGE_ICI, PAGE_AUTRE, PAGE_POINTS] = [...listePages.children].map((li) => li.outerHTML);
  const PAGE_APRES = listePages.lastElementChild.outerHTML;
  const PAR_PAGE = { seances: 12, fiches: 12, liste: 24, mur: 24, cartes: 12, complete: 12, pile: Infinity }; // la pile n'a pas de pages
  const tuiles = [...document.querySelectorAll('[data-phase]')];
  const CLASSES_CHOISIE = ['border-orange', 'bg-orange/[0.07]', 'shadow-[inset_0_0_0_1px_var(--color-orange)]'];
  const PUCE_ACTIVE = ['border-orange', 'bg-orange/10', 'font-semibold'];
  const AGE = 'rounded-md px-1.5 py-0.5 font-mono text-xs font-medium bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] text-muted-foreground';
  const LOGO_COMITE = 'app/comite-gironde.svg';
  const SEANCE = '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>';

  /* La carte d'une séance : celle de l'application, à son thème et à son objectif, qui mène aux
     pages de la maquette. Une séance composée reprend la carte de la séance qu'elle emprunte, à ses
     repères et à son auteur. */
  const cartes = new Map();
  function carteDe(seance) {
    if (!cartes.has(seance.cle)) {
      const enveloppe = noeud(G.cartes[seance.source ?? seance.cle]), carte = enveloppe.firstElementChild;
      carte.querySelectorAll('a[href^="/entrainements/"]').forEach((a) => { a.href = adresse(seance); });
      carte.dataset.mqSeance = seance.cle;
      carte.querySelector('h3').textContent = seance.theme;
      const objectif = carte.querySelector('h3 + div p');
      if (objectif) objectif.textContent = seance.objectif;
      if (seance.source) {
        carte.removeAttribute('data-testid');
        const ages = carte.querySelector('.justify-end');
        if (ages) ages.innerHTML = seance.categories.map((c) => `<span class="${AGE}">${c}</span>`).join('');
        const [phase, niveau, ...autres] = carte.querySelector('ul[aria-label="Repères de la séance"]').children;
        const dessin = document.querySelector(`[data-phase="${seance.phase}"] svg`);
        if (dessin) phase.querySelector('svg').innerHTML = dessin.innerHTML;
        ecris(phase, PHASES[seance.phase]);
        niveau.textContent = seance.niveau;
        autres.forEach((e) => e.remove());
        if (seance.dispositif) { const dispositif = niveau.cloneNode(false); dispositif.textContent = seance.dispositif; niveau.after(dispositif); }
        if (!seance.niveau) niveau.remove(); // une séance sans niveau n'en montre pas
        const pied = carte.firstElementChild.children[1];
        const chiffres = { Situations: seance.situations.length, Effectif: seance.effectif, Durée: seance.duree, Date: seance.date };
        [...pied.firstElementChild.children].forEach((ligne) => { const valeur = chiffres[ligne.firstElementChild.textContent.trim()]; if (valeur !== undefined) ligne.lastElementChild.textContent = valeur; });
        const [initiales, nom] = pied.children[1].children;
        initiales.textContent = seance.auteur.split(' ').map((m) => m[0]).join('');
        (nom.querySelector('.truncate') ?? nom).textContent = seance.auteur;
        // une séance d'un groupe mis en avant porte son logo dans la liste de tout le monde
        if (seance.groupe) pied.children[1].insertAdjacentHTML('beforeend', `<span class="mq-marque"><img src="${LOGO_COMITE}" alt="Comité de Gironde"></span>`);
      }
      cartes.set(seance.cle, enveloppe.outerHTML);
    }
    return cartes.get(seance.cle);
  }

  // ---------- les filtres
  /* La recherche de l'en-tête cherche ce que montre le mode. Pour une séance, elle lit le thème,
     l'objectif, les catégories et le niveau ; pour une situation, elle lit en plus son type, ses
     mots-clés et tout son texte. Chaque mot tapé doit s'y trouver, accents et majuscules à part. */
  const plat = (texte) => String(texte ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let motsLus = null, motsTapes = [];
  const motsCherches = () => { if (motsLus !== etat.mots) { motsLus = etat.mots; motsTapes = plat(etat.mots).split(/\s+/).filter(Boolean); } return motsTapes; };
  const litSeance = new Map(), litTexte = new Map();
  const deLaSeance = (seance) => { if (!litSeance.has(seance.cle)) litSeance.set(seance.cle, plat(`${seance.theme} ${seance.objectif ?? ''} ${seance.categories.join(' ')} ${seance.niveau ?? ''}`)); return litSeance.get(seance.cle); };
  const duTexte = (situation) => { if (!litTexte.has(situation.html)) litTexte.set(situation.html, plat((situation.html ?? '').replace(/<[^>]+>/g, ' '))); return litTexte.get(situation.html); };
  const seanceTrouvee = (seance) => { const mots = motsCherches(), ou = mots.length ? deLaSeance(seance) : ''; return mots.every((m) => ou.includes(m)); };
  const situationTrouvee = (seance, situation) => {
    const mots = motsCherches();
    if (!mots.length) return true;
    const ou = `${deLaSeance(seance)} ${plat(`${situation.type ?? ''} ${situation.titreDuModele ? '' : situation.titre ?? ''} ${situation.tags.join(' ')}`)} ${duTexte(situation)}`;
    return mots.every((m) => ou.includes(m));
  };
  /* Ce qu'on cherche. Dans la version proposée : les catégories des équipes cochées et celles d'« Une
     autre », les séances du groupe mis en avant si on l'a touché ; le niveau n'y cache rien. Dans
     les autres affichages, un niveau demandé écarte les séances d'un autre niveau, jamais celles
     qui n'en ont pas. */
  const CATEGORIES = ['Baby', 'Mini', 'U7', 'U9', 'U11', 'U13', 'U15', 'U18', 'Seniors', 'Handfit'], NIVEAUX = ['Débutant', 'Intermédiaire', 'Confirmé'];
  const enPile = () => (etat.affichage ?? 'pile') === 'pile';
  const equipesCochees = () => etat.equipes.filter((e) => etat.cochees.includes(cleEquipe(e)));
  const categoriesCherchees = () => (enPile()
    ? CATEGORIES.filter((c) => etat.categories.includes(c) || equipesCochees().some((e) => e.cat === c))
    : etat.categories);
  const garde = (seance, sansPhase, enSituations = etat.situations) => {
    const pile = enPile(), categories = categoriesCherchees();
    return (enSituations || seanceTrouvee(seance))
      && (sansPhase || !etat.phase || seance.phase === etat.phase)
      && (categories.length === 0 || seance.categories.some((c) => categories.includes(c)))
      && (pile || etat.niveaux.length === 0 || !seance.niveau || etat.niveaux.includes(seance.niveau))
      && (!pile || !etat.source || seance.groupe === etat.source)
      && (enSituations || !etat.dispositif || seance.dispositif === etat.dispositif);
  };
  /* Le niveau classe sans cacher : les séances du niveau d'une équipe cochée, ou d'un niveau
     demandé, passent devant ; les autres suivent, celles sans niveau comprises. */
  const duNiveau = () => {
    const equipes = equipesCochees();
    return (seance) => Boolean(seance.niveau) && (etat.niveaux.includes(seance.niveau) || equipes.some((e) => e.niv === seance.niveau && seance.categories.includes(e.cat)));
  };
  const classe = (seances) => { const devant = duNiveau(); return [...seances.filter(devant), ...seances.filter((s) => !devant(s))]; };
  /* Les phases de jeu des catégories cherchées, comme dans l'application : celles des jeunes, celles
     des grands, ou les six quand les deux se mêlent. Une phase choisie suit la catégorie. */
  const JEUNES = ['Baby', 'Mini', 'U7', 'U9', 'U11', 'U13', 'Handfit'];
  const PHASES_JEUNES = ['attaque', 'defense', 'grand-espace'], PHASES_GRANDS = ['attaque-placee', 'defense-placee', 'grand-espace', 'repli-defensif'];
  const TOUTES_LES_PHASES = ['attaque-placee', 'defense-placee', 'repli-defensif', 'grand-espace', 'attaque', 'defense']; // les six, à la suite : les grands, tous les âges, les moins de 13 ans
  const VERS_JEUNES = { 'attaque-placee': 'attaque', 'defense-placee': 'defense', 'repli-defensif': 'defense' }, VERS_GRANDS = { attaque: 'attaque-placee', defense: 'defense-placee' };
  const phasesPour = (categories) => {
    const jeunes = categories.filter((c) => JEUNES.includes(c)).length;
    if (categories.length > 0 && jeunes === categories.length) return PHASES_JEUNES;
    if (categories.length > 0 && jeunes === 0) return PHASES_GRANDS;
    return null; // les six, rangées comme dans l'application
  };
  /* Les situations d'un type, ou de tous quand aucun n'est choisi (une situation sans type ne se
     cherche pas). */
  const situationsDe = (seances, cle) => seances.flatMap((seance) => seance.situations
    .filter((s) => (cle ? AFFICHABLE[cle].types.includes(s.type) : Boolean(s.type)) && situationTrouvee(seance, s))
    .map((situation) => ({ seance, situation })));
  const combien = (seances, cle) => situationsDe(seances, cle).length;

  // ---------- la rangée : séances complètes, ou un type de situation
  const PUCE = 'inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-sm transition-colors tactile:h-cible border-filet-fort bg-card text-foreground hover:bg-accent/50';
  const rangee = noeud(`<div class="mq-afficher" role="group" aria-label="Afficher">
    <span class="mq-afficher-nom">Afficher</span>
    <div class="mq-afficher-choix">
      <button type="button" class="${PUCE}" data-type="">${svg(SEANCE, 'size-4 text-muted-foreground')}Séances complètes</button>
      <span class="mq-afficher-filet" aria-hidden="true"></span>
      ${TYPES.map(({ cle, nom }) => `<button type="button" class="${PUCE}" data-type="${cle}">${nom}<span class="mq-compte"></span></button>`).join('')}
    </div>
  </div>`);
  resultats.before(rangee);

  const puceCategories = [...document.querySelectorAll('button[aria-haspopup="dialog"]')].find((b) => b.textContent.includes('Catégorie et niveau'));
  const libelle = (puce) => [...puce.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());

  /* Le texte d'une situation, tel que l'application l'écrit dans Présenter : ses titres de rubrique
     y reprennent leur habit, relevé dans les écrans de Présenter, et leur icône. */
  const NOMS_RUBRIQUES = { 'a-faire': 'À faire', 'a-verifier': 'À vérifier', 'a-dire': 'À dire', evoluer: 'Pour faire évoluer' };
  const enTetes = {}, ICONES = {};
  for (const html of [...Object.values(window.MQ_ECRANS), ...Object.values(P).flatMap((ecrans) => ecrans.slice(1))]) {
    if (SECTIONS.every((section) => enTetes[section])) break;
    noeud(html).querySelectorAll('.tiptap > h1[data-section]').forEach((h) => {
      enTetes[h.dataset.section] ??= h.outerHTML;
      ICONES[h.dataset.section] ??= h.querySelector('.carte-icone')?.outerHTML ?? '';
    });
  }
  /* Le même texte, rubrique par rubrique, puis phrase par phrase : ses paragraphes et les lignes de
     ses tableaux, sans les aides que le modèle de séance glisse sous chaque titre. Les situations
     d'une séance composée sont celles d'une séance relevée : un texte n'est lu qu'une fois. */
  const lus = new Map();
  function rubriques(situation) {
    if (!lus.has(situation.html)) {
      const groupes = [];
      for (const bloc of noeud(`<div>${habille(situation.html, enTetes)}</div>`).children) {
        const section = bloc.dataset.section ?? '', dernier = groupes.at(-1);
        if (dernier && dernier.section === section) dernier.html += bloc.outerHTML; else groupes.push({ section, html: bloc.outerHTML });
      }
      for (const groupe of groupes) {
        groupe.lignes = [...noeud(`<div>${groupe.html}</div>`).querySelectorAll('p, h3, tr')]
          .filter((e) => !e.matches('.est-template-canonique') && (e.tagName === 'TR' || !e.closest('tr')))
          .map((e) => ({
            html: e.tagName === 'TR' ? [...e.children].map((c) => echappe(c.textContent.trim())).filter(Boolean).join(' · ') : e.innerHTML.replace(/<(?!\/?(?:strong|em|u|s)\b)[^>]*>/g, ' ').trim(),
            sous: e.tagName === 'H3', fils: Boolean(e.closest('li')?.parentElement.closest('li')),
          }))
          .filter((ligne) => ligne.html.replace(/<[^>]*>/g, '').trim());
      }
      lus.set(situation.html, groupes.filter((groupe) => groupe.lignes.length));
    }
    return lus.get(situation.html);
  }
  /* Ce qu'il y a à faire, en quelques points : la rubrique « À faire » ou, sans elle, le début du texte. */
  const points = (situation) => { const groupes = rubriques(situation); return (groupes.find((g) => g.section === 'a-faire') ?? groupes[0])?.lignes ?? []; };
  const MUETTE = '<p class="mq-muette text-muted-foreground">Pas de texte : tout est dans le schéma.</p>';
  const texteEntier = (situation) => {
    const groupes = rubriques(situation);
    return groupes.length ? `<div class="mq-fiche-texte vMq5xW_conteneur text-foreground [&amp;_.ProseMirror]:min-h-0 [&amp;_.ProseMirror]:max-w-none [&amp;_.ProseMirror]:p-0"><div><div class="tiptap ProseMirror prose prose-sm KqKITa_tiptapEditor">${groupes.map((g) => `<div class="mq-rubrique">${g.html}</div>`).join('')}</div></div></div>` : MUETTE;
  };
  const enPoints = (situation) => {
    const liste = points(situation);
    return liste.length ? `<ul class="mq-points">${liste.map((ligne) => `<li>${ligne.html}</li>`).join('')}</ul>` : MUETTE;
  };
  /* Le schéma d'une situation ; une situation sur cinq n'en a pas : le début de son texte en tient lieu. */
  const LIGNES = '<path d="M15 12H3"/><path d="M17 18H3"/><path d="M21 6H3"/>';
  const schema = (situation, attributs = 'loading="lazy"') => (situation.image
    ? `<img alt="" ${attributs} src="schemas/${situation.image}" width="${situation.l}" height="${situation.h}">`
    : `<span class="mq-sans-schema text-muted-foreground">${svg(LIGNES)}<span>${echappe(situation.consignes || 'Sans schéma')}</span></span>`);

  /* La fiche d'une situation est de la famille de la carte d'une séance : elle en garde la coque,
     le pied et les gestes. Serrée, pour en ranger des centaines : le schéma, ce qu'il y a à faire
     en quelques points, la séance d'où elle vient. Entière, à côté de la liste : toutes ses
     rubriques. Dans les deux cas le schéma ouvre la lecture en grand. */
  const COCHE = '<path d="M20 6 9 17l-5-5"/>';
  const AGRANDIR = '<path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/><path d="M9 21H3v-6"/>';
  const PRESENTER = '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>';
  function ficheSituation({ seance, situation }, { entiere = false } = {}) {
    const copiee = etat.copiee === situation.id, lien = adresse(seance, situation), lire = `data-lire="${situation.id}"`;
    const enveloppe = noeud(carteDe(seance)), carte = enveloppe.firstElementChild;
    carte.classList.add('mq-fiche', entiere ? 'mq-fiche--entiere' : 'mq-fiche--serree');
    if (!entiere && etat.choisie === situation.id) carte.classList.add('mq-ici');
    carte.style.setProperty('--acc', 'var(--color-orange)');
    carte.removeAttribute('data-testid'); carte.removeAttribute('data-mq-seance');
    const plan = carte.firstElementChild, [corps, pied] = plan.children;
    const ages = corps.querySelector('.justify-end')?.outerHTML ?? '';

    plan.className = 'mq-fiche-plan';
    plan.insertAdjacentHTML('afterbegin', `<button type="button" class="mq-fiche-schema${situation.image && situation.l / situation.h > 1.6 ? ' mq-terrain-entier' : ''} bg-secondary" ${lire} aria-label="Lire la situation en grand">
      ${schema(situation)}
      <span aria-hidden="true" class="pointer-events-none absolute top-2 right-2 flex size-8 items-center justify-center rounded-full border border-filet bg-card/85 text-foreground shadow-sm">${svg(AGRANDIR, 'size-4')}</span>
    </button>`);
    corps.className = 'mq-fiche-corps';
    corps.innerHTML = `
      ${situation.titreDuModele
        ? `<h3 class="sr-only">${echappe(situation.type)} de la séance « ${echappe(seance.theme)} »</h3>`
        : `<h3 class="font-serif ${entiere ? 'text-xl' : 'text-lg'} font-semibold leading-tight tracking-[-0.015em]">${echappe(situation.titre)}</h3>`}
      ${entiere ? texteEntier(situation) : enPoints(situation)}`;

    pied.firstElementChild.outerHTML = `<div class="mq-fiche-seance">
      <div class="flex items-center gap-2.5">
        <span class="text-muted-foreground text-[10px] uppercase tracking-[0.12em]">Séance</span>
        <span class="h-px min-w-2.5 flex-1 bg-[linear-gradient(90deg,color-mix(in_srgb,var(--acc)_35%,transparent),transparent)]" aria-hidden="true"></span>
        ${ages}
      </div>
      <a class="font-serif text-base font-semibold leading-snug" href="${lien}">${echappe(seance.theme)}</a>
      ${entiere ? '' : `<p class="text-muted-foreground text-xs">par ${echappe(seance.auteur)}</p>`}
    </div>`;
    if (!entiere) pied.children[1].remove(); // serrée, la fiche nomme l'auteur sous le thème

    const gestes = pied.querySelector('.mt-auto');
    const fleche = gestes.querySelector('[data-slot="dropdown-menu-trigger"][aria-label="Plus d\'actions"]');
    if (fleche) {
      // Au doigt, le bouton double de la carte : Présenter, et Copier à la place de la flèche.
      carte.classList.add('mq-doigt');
      gestes.innerHTML = `<div class="flex items-center gap-[2px]">
        <button type="button" class="${fleche.previousElementSibling.className}" ${lire}>${svg(PRESENTER, 'h-[18px] w-[18px]')}Présenter</button>
        <button type="button" class="${fleche.className}" data-copier="${situation.id}" aria-pressed="${copiee}" aria-label="${copiee ? 'Situation copiée' : 'Copier la situation'}">${svg(copiee ? COCHE : COPIE, 'h-5 w-5')}</button>
      </div>`;
    } else {
      // À la souris, le bouton de la carte ouvre la séance ; Présenter et Copier l'accompagnent.
      const petit = [...gestes.querySelectorAll('button')].at(-1).className, ouvrir = gestes.querySelector('a').className;
      gestes.innerHTML = entiere
        ? `<div class="flex flex-col gap-2">
          <a class="${ouvrir}" href="${lien}">Ouvrir la séance</a>
          <div class="flex items-center justify-between gap-0.5">
            <button type="button" class="${petit} mq-petit" ${lire}>${svg(PRESENTER, 'h-3.5 w-3.5')}Présenter</button>
            <button type="button" class="${petit} mq-petit" data-copier="${situation.id}" aria-pressed="${copiee}">${svg(copiee ? COCHE : COPIE, 'h-3.5 w-3.5')}${copiee ? 'Copiée' : 'Copier'}</button>
          </div>
        </div>`
        : `<div class="flex items-center gap-1">
          <a class="${ouvrir} mq-ouvrir" href="${lien}">Ouvrir la séance</a>
          <button type="button" class="${petit}" ${lire} title="Présenter" aria-label="Présenter la situation">${svg(PRESENTER, 'h-4 w-4')}</button>
          <button type="button" class="${petit}" data-copier="${situation.id}" aria-pressed="${copiee}" title="${copiee ? 'Copiée' : 'Copier'}" aria-label="${copiee ? 'Situation copiée' : 'Copier la situation'}">${svg(copiee ? COCHE : COPIE, 'h-4 w-4')}</button>
        </div>`;
    }
    return enveloppe.outerHTML;
  }

  /* La carte d'une situation : le thème de sa séance, en grand, ses catégories, et son schéma à la
     position de départ, assez large pour qu'on y lise l'exercice. Elle garde la coque de la carte
     d'une séance, sans son liseré ni son soulèvement au survol : rien ne bouge sous la souris. La
     toucher ouvre la situation dans Présenter, d'où on la copie et d'où l'on ouvre sa séance. */
  const COQUE = noeud(G.cartes.circ).firstElementChild.className.split(' ').filter((c) => !/^(@container|border-t-|\[border-top-color|p-0$|gap-0$|hover:|transition|duration-|ease-|motion-reduce:)/.test(c)).join(' ');
  const carteSituation = ({ seance, situation }) => `<button type="button" class="${COQUE} mq-situation${situation.id === etat.choisie ? ' mq-ici' : ''}" data-lire="${situation.id}" aria-label="${echappe(`${situation.type} de la séance « ${seance.theme} », ${seance.categories.join(', ')}${situation.id === etat.copiee ? ', copiée' : ''}`)}">
    <span class="mq-situation-tete">
      <span class="mq-situation-theme font-serif font-semibold tracking-[-0.015em]">${echappe(seance.theme)}</span>
      <span class="mq-situation-ages">${seance.categories.map((c) => `<span class="${AGE}">${c}</span>`).join('')}</span>
    </span>
    <span class="mq-situation-schema bg-secondary">
      ${schema(situation)}
      ${situation.id === etat.copiee ? `<span class="mq-situation-copiee border border-filet bg-card text-foreground">${svg(COCHE)}Copiée</span>` : ''}
    </span>
  </button>`;

  // ---------- six façons de montrer les situations trouvées : les trois d'avant la réunion, la carte d'après, la fiche complète, la pile
  const ages = (seance) => seance.categories.map((c) => `<span class="${AGE}">${c}</span>`).join('');
  const nomDe = ({ seance, situation }) => echappe(situation.titreDuModele ? `${situation.type} de la séance « ${seance.theme} »` : situation.titre);
  const COTE_A_COTE = TAILLE !== 'tel'; // la fiche à côté de la liste, dès qu'il y a la place

  /* Les fiches : le schéma et ce qu'il y a à faire, rangés comme les cartes des séances. */
  const lesFiches = (visibles) => visibles.map((t) => ficheSituation(t)).join('');

  /* La liste : les situations en lignes serrées. Dès qu'il y a la place, celle qu'on a choisie se
     lit en entier à côté ; au téléphone, une ligne s'ouvre en grand. */
  function listeEtFiche(visibles) {
    const i = Math.max(0, visibles.findIndex((t) => t.situation.id === etat.choisie));
    return `<div class="mq-lignes" role="group" aria-label="Situations trouvées">
      ${visibles.map((t, k) => `<button type="button" class="mq-ligne border border-filet bg-card ${COTE_A_COTE ? (k === i ? CLASSES_CHOISIE.join(' ') : '') : (t.situation.id === etat.choisie ? 'mq-ici' : '')}" ${COTE_A_COTE ? `data-choisir="${t.situation.id}" aria-pressed="${k === i}"` : `data-lire="${t.situation.id}"`}>
        <span class="mq-ligne-schema bg-secondary">${schema(t.situation)}</span>
        <span class="mq-ligne-texte">
          ${t.situation.titreDuModele ? '' : `<b class="font-serif">${echappe(t.situation.titre)}</b>`}
          <span class="mq-ligne-phrase${t.situation.consignes ? '' : ' text-muted-foreground italic'}">${echappe(t.situation.consignes || 'Pas de texte : tout est dans le schéma.')}</span>
          <span class="mq-ligne-seance"><span class="font-serif text-muted-foreground">${echappe(t.seance.theme)}</span>${ages(t.seance)}</span>
        </span>
      </button>`).join('')}
    </div>
    ${COTE_A_COTE ? `<div class="mq-volet">${ficheSituation(visibles[i], { entiere: true })}</div>` : ''}`;
  }

  /* Le mur : rien que les schémas, pour en voir le plus possible ; en toucher un l'ouvre en grand. */
  const mur = (visibles) => visibles.map((t) => `<div class="mq-case">
    <button type="button" class="mq-tuile bg-secondary border border-filet${t.situation.id === etat.choisie ? ' mq-ici' : ''}" data-lire="${t.situation.id}" aria-label="${nomDe(t)}">${schema(t.situation)}</button>
    <p class="mq-tuile-legende">${t.situation.titreDuModele ? '' : `<b class="font-serif">${echappe(t.situation.titre)}</b>`}<span class="font-serif text-muted-foreground">${echappe(t.seance.theme)}</span><span class="mq-tuile-ages">${ages(t.seance)}</span></p>
  </div>`).join('');
  /* Les cartes : le thème de la séance et le schéma, assez grands pour se lire sans ouvrir la situation. */
  const lesCartes = (visibles) => visibles.map(carteSituation).join('');

  /* La fiche complète : une fiche d'exercice. En tête, la séance d'où vient la situation, dite avec
     les formes qu'a sa carte dans l'application, pour qu'aucune n'ait besoin d'étiquette : le thème,
     l'objectif entre guillemets, les catégories, le niveau, la phase de jeu et son dessin, le
     dispositif. Dessous, le schéma et le début du texte, côte à côte dès que la fiche est assez
     large, l'un sous l'autre sinon ; chaque rubrique du texte garde l'icône et la couleur qu'elle a
     dans l'application, et le texte trop long s'estompe : la suite se lit dans Présenter. Une
     situation sans texte donne toute la largeur à son schéma. Toute la fiche ouvre la situation. */
  const [PASTILLE_PHASE, PASTILLE] = [...noeud(G.cartes.circ).querySelector('ul[aria-label="Repères de la séance"]').children].map((li) => li.className);
  const DESSIN_PHASE = noeud(G.cartes.circ).querySelector('ul[aria-label="Repères de la séance"] svg');
  const dessins = new Map();
  function dessinDe(phase) {
    if (!dessins.has(phase)) {
      const dessin = DESSIN_PHASE.cloneNode(true), tuile = document.querySelector(`[data-phase="${phase}"] svg`);
      if (tuile) dessin.innerHTML = tuile.innerHTML;
      dessins.set(phase, dessin.outerHTML);
    }
    return dessins.get(phase);
  }
  const tete = (seance, theme) => `<header class="mq-fc-tete">
        <h3 class="mq-fc-theme font-serif font-semibold tracking-[-0.015em]">${theme}</h3>
        ${seance.objectif ? `<p class="mq-fc-objectif font-serif italic text-muted-foreground"><span aria-hidden="true">“</span>${echappe(seance.objectif)}</p>` : ''}
        <ul class="mq-fc-reperes" aria-label="Repères de la séance">
          ${seance.categories.map((c) => `<li class="${AGE}">${c}</li>`).join('')}
          ${seance.niveau ? `<li class="${PASTILLE}">${echappe(seance.niveau)}</li>` : ''}
          <li class="${PASTILLE_PHASE}">${dessinDe(seance.phase)}${PHASES[seance.phase]}</li>
          ${seance.dispositif ? `<li class="${PASTILLE}">${echappe(seance.dispositif)}</li>` : ''}
        </ul>
      </header>`;
  /* Le texte d'une situation, serré : chaque rubrique sous son icône, phrase par phrase. */
  const texteDe = (situation) => {
    const texte = rubriques(situation), titre = situation.titreDuModele ? '' : situation.titre;
    return texte.length || titre ? `<div class="mq-fc-texte" data-coupe>
          ${titre ? `<p class="mq-fc-titre">${echappe(titre)}</p>` : ''}
          ${texte.map(({ section, lignes }) => `<div class="mq-fc-rubrique">${ICONES[section] ?? ''}<ul${NOMS_RUBRIQUES[section] ? ` aria-label="${NOMS_RUBRIQUES[section]}"` : ''}>${lignes.map((ligne) => `<li${ligne.sous ? ' class="mq-fc-sous"' : ligne.fils ? ' class="mq-fc-fils"' : ''}>${ligne.html}</li>`).join('')}</ul></div>`).join('')}
        </div>` : '';
  };
  const boutonCopier = (situation) => `<button type="button" class="mq-geste bg-primary text-primary-foreground hover:bg-primary/90" data-copier="${situation.id}" aria-pressed="${situation.id === etat.copiee}">${situation.id === etat.copiee ? `${svg(COCHE)}Situation copiée` : `${svg(COPIE)}Copier la situation`}</button>`;
  /* `gestes` : sous la fiche, de quoi la retirer des favoris, ou la copier. */
  function ficheComplete({ seance, situation }, { gestes = false } = {}) {
    const copiee = situation.id === etat.copiee, texte = texteDe(situation);
    const nom = `${situation.type} de la séance « ${seance.theme} », ${seance.categories.join(', ')}${copiee ? ', copiée' : ''}`;
    return `<article class="${COQUE} mq-fiche-complete${situation.id === etat.choisie ? ' mq-ici' : ''}">
      ${tete(seance, `<button type="button" class="mq-fc-ouvre" data-lire="${situation.id}" aria-label="${echappe(nom)}">${echappe(seance.theme)}</button>`)}
      <div class="mq-fc-corps${texte && situation.image ? '' : ' mq-fc-seul'}">
        ${situation.image ? `<div class="mq-fc-schema bg-secondary">
          ${schema(situation)}
          ${copiee ? `<span class="mq-situation-copiee border border-filet bg-card text-foreground">${svg(COCHE)}Copiée</span>` : ''}
        </div>` : ''}
        ${texte}
      </div>
      ${gestes ? `<footer class="mq-fc-gestes border-t border-filet">
        <button type="button" class="mq-geste border border-filet-fort text-foreground hover:bg-accent/50" data-retirer="${situation.id}">Retirer</button>
        ${boutonCopier(situation)}
      </footer>` : ''}
    </article>`;
  }
  const fichesCompletes = (visibles) => visibles.map((t) => ficheComplete(t)).join('');

  /* La version proposée : la Communauté a deux modes, choisis sur le curseur de sa barre. « Séances
     complètes » est la Communauté d'aujourd'hui. « Situations » prend la page, sous la barre : le
     rayon du groupe mis en avant, puis la grille de ce qui est trouvé, sans pages. Une situation
     touchée s'ouvre à côté de la grille ; au téléphone, elle s'ouvre sur tout l'écran, une par une.
     Le cœur d'une situation la range dans les favoris. */
  const FIN = 'fin'; // la pile est vide : tout a été vu
  const PAR_ID = new Map(SEANCES.flatMap((seance) => seance.situations.map((situation) => [situation.id, { seance, situation }])));
  const RANG_DU_TYPE = new Map(TYPES.flatMap((t, n) => t.types.map((nom) => [nom, n])));
  /* Les favoris : rangés par type de situation, le plus récent d'abord. */
  const misesDeCote = () => [...etat.gardees].reverse().map((id) => PAR_ID.get(id)).filter(Boolean)
    .sort((a, b) => RANG_DU_TYPE.get(a.situation.type) - RANG_DU_TYPE.get(b.situation.type));
  const rangDansLaPile = (trouvees) => (etat.pile === FIN ? trouvees.length : Math.max(0, trouvees.findIndex((t) => t.situation.id === etat.pile)));
  const REVENIR = '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>';
  const CROIX = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';
  const CHEVRON = '<path d="m6 9 6 6 6-6"/>', GAUCHE = '<path d="m15 18-6-6 6-6"/>';
  const COEUR = '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>';
  const CONTOUR = 'border border-filet-fort text-foreground hover:bg-accent/50', PLEIN = 'bg-primary text-primary-foreground hover:bg-primary/90';

  // ---------- l'en-tête : les deux réglages de la page, et les filtres de chaque mode
  const racine = document.documentElement;
  const enteteDestination = document.querySelector('[data-entete-destination]'), laPage = enteteDestination.parentElement.parentElement;
  laPage.classList.add('mq-page');
  let contenu = resultats;
  while (contenu.parentElement !== enteteDestination.parentElement) contenu = contenu.parentElement;
  contenu.classList.add('mq-contenu');
  document.querySelector('button.fixed.rounded-full')?.classList.add('mq-creer');
  /* L'en-tête reste celui de l'application. Dessous, une barre porte les choix, dans l'ordre où ils
     se font : ce qu'on cherche, pour quelles équipes, quelle phase de jeu. Ce qu'on cherche se
     choisit sur un curseur, chaque côté avec son pictogramme : la feuille d'une séance, ou le
     terrain d'une situation, celui de la tuile « Grand espace » sans son trait de passe. L'étape des
     équipes arrive déjà réglée sur celles du coach. Les phases sont les tuiles de l'application,
     avec leurs pictogrammes : là où il y a la largeur, elles tiennent dans la barre, à la suite des
     équipes ou sur leur rangée, une fois la phase choisie ; d'ici là, l'étape dit que toutes sont
     montrées. Le type de situation et le dispositif se choisissent alors au bout du titre de ce
     qu'on trouve. Au téléphone, le curseur a sa ligne et trois étapes se suivent
     dessous : les équipes, la phase, puis le type ou le dispositif ; l'étape de la phase ouvre les
     tuiles en grand, une par ligne. */
  const terrain = document.querySelector('[data-phase="grand-espace"] svg').cloneNode(true);
  terrain.querySelectorAll('.stroke-peach').forEach((trait) => trait.remove());
  terrain.setAttribute('viewBox', '2 6 44 36');
  terrain.setAttribute('class', 'mq-terrain fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round]');
  const etapeDe = (nom, attributs) => `<button type="button" class="mq-etape" ${attributs} aria-expanded="false"><span class="mq-etape-nom text-muted-foreground">${nom}</span><span class="mq-etape-dit"></span>${svg(CHEVRON)}</button>`;
  const barre = noeud(`<div class="mq-barre-zone"><div class="mq-barre-choix border border-filet-fort bg-card" role="group" aria-label="Ce que vous cherchez">
    <div class="mq-etape mq-etape--mode"><span class="mq-etape-nom text-muted-foreground">Je cherche</span>
      <div class="mq-modes" role="group" aria-label="Ce que montre la Communauté">
        <button type="button" data-mode="seances">${svg(SEANCE)}<span>Séances<span class="mq-long">&nbsp;complètes</span></span></button>
        <button type="button" data-mode="situations">${terrain.outerHTML}<span>Situations</span></button>
      </div>
    </div>
    ${etapeDe('Pour', 'data-etape="equipes" aria-haspopup="dialog"')}
    ${LARGE ? '<div class="mq-etape mq-etape--phases" role="group" aria-label="Phase de jeu"></div><div class="mq-etape mq-etape--attente" aria-hidden="true"><span class="mq-etape-nom text-muted-foreground">Phase de jeu</span><span class="mq-etape-dit">Toutes</span></div>'
      : `${etapeDe('Phase', 'data-menu="phase" aria-controls="mq-demande"')}${etapeDe('Type', 'data-menu="type" aria-haspopup="menu"')}${etapeDe('Dispositif', 'data-menu="dispositif" aria-haspopup="menu"')}`}
  </div></div>`);
  const barreChoix = barre.firstElementChild, etapePhases = barre.querySelector('.mq-etape--phases');
  const ETAPES = Object.fromEntries([...barre.querySelectorAll('[data-menu]')].map((b) => [b.dataset.menu, b]));
  const modes = barre.querySelector('.mq-modes'), puceEquipes = barre.querySelector('[data-etape="equipes"]');
  /* L'étape des équipes dit les catégories cherchées ; faute de place, elle n'en nomme qu'une et
     compte les autres. La place se mesure avec les polices de la page : on la reprend quand elles
     arrivent. */
  let ditesPuce = [];
  const nommePuce = () => {
    const nom = puceEquipes.querySelector('.mq-etape-dit');
    nom.textContent = ditesPuce.length > 2 ? `${ditesPuce.slice(0, 2).join(', ')} +${ditesPuce.length - 2}` : ditesPuce.join(' et ') || (LARGE ? 'Toutes les catégories' : 'Toutes');
    if (ditesPuce.length > 1 && nom.scrollWidth > nom.clientWidth) nom.textContent = `${ditesPuce[0]} +${ditesPuce.length - 1}`;
  };
  document.fonts?.ready.then(nommePuce);
  racine.classList.add(`mq-${TAILLE}`);
  enteteDestination.querySelector('header').after(barre);
  const NOMS_FILTRES = { type: 'Type de situation', dispositif: 'Dispositif et système' };
  // les autres filtres de l'application ne valent que pour les séances
  const defile = puceCategories.parentElement;
  const seancesSeules = [...defile.children].filter((b) => b !== puceCategories);
  puceCategories.classList.add('mq-puce-categories');
  defile.parentElement.classList.add('mq-rangee-puces');
  const puceDispositif = seancesSeules.find((b) => b.textContent.includes('Dispositif'));
  Object.assign(puceDispositif.dataset, { menu: 'dispositif' });
  puceDispositif.setAttribute('aria-haspopup', 'menu');

  /* Ce que propose chaque filtre, avec le nombre de situations qu'il laisse. */
  const CHOIX = {
    type: (retenues) => [{ valeur: '', nom: 'Toutes les situations', compte: combien(retenues, null) }, ...TYPES.map(({ cle, nom }) => ({ valeur: cle, nom, compte: combien(retenues, cle) }))],
    // les séances ne se comptent pas d'avance : le dispositif se choisit sans nombre
    dispositif: () => [{ valeur: '', nom: 'Tous les dispositifs' }, ...[...new Set(SEANCES.map((s) => s.dispositif).filter(Boolean))].sort().map((d) => ({ valeur: d, nom: d }))],
  };
  let menu = null;
  function fermeMenu() { if (!menu) return; menu.boite.remove(); menu.puce.setAttribute('aria-expanded', 'false'); menu = null; }
  function ouvreMenu(puce) {
    const filtre = puce.dataset.menu, dejaOuvert = menu?.puce === puce;
    fermeMenu(); ferme();
    if (dejaOuvert) return;
    const choisi = etat[filtre] ?? '';
    const boite = noeud(`<div class="mq-menu border border-filet bg-card text-foreground" role="menu" aria-label="${NOMS_FILTRES[filtre]}">${CHOIX[filtre](SEANCES.filter((s) => garde(s))).map((choix) => `<button type="button" role="menuitemradio" aria-checked="${choix.valeur === choisi}" data-choix="${filtre}" data-valeur="${echappe(choix.valeur)}"${choix.compte === 0 && choix.valeur !== choisi ? ' disabled' : ''}>${choix.icone ?? ''}<span>${echappe(choix.nom)}</span><span class="font-mono text-muted-foreground">${choix.compte === undefined ? '' : nombreDe(choix.compte)}</span></button>`).join('')}</div>`);
    document.body.append(boite);
    const r = puce.getBoundingClientRect();
    boite.style.left = `${Math.max(8, Math.min(r.left, innerWidth - boite.offsetWidth - 8))}px`;
    boite.style.top = `${r.bottom + 6}px`;
    if (puce.classList.contains('mq-etape')) boite.style.minWidth = `${Math.round(r.width)}px`; // sous une étape, le menu a sa largeur
    boite.style.maxHeight = `${innerHeight - r.bottom - 14}px`;
    menu = { puce, boite };
    puce.setAttribute('aria-expanded', 'true');
    (boite.querySelector('[aria-checked="true"]') ?? boite.firstElementChild).focus({ preventScroll: true });
  }

  // ---------- sous la barre : le groupe mis en avant, puis ce qu'on trouve
  const DROITE = '<path d="m9 18 6-6-6-6"/>', PLUS = '<path d="M5 12h14"/><path d="M12 5v14"/>';
  const bandeau = contenu.querySelector('section[aria-label="Groupes mis en avant"]');
  bandeau.classList.add('mq-bandeau');
  const AIDE_COMITE = bandeau.querySelector('ul.list-disc')?.outerHTML ?? '';
  const grillePhases = tuiles[0].parentElement.closest('.grid');
  /* La première visite : la page ne sait pas encore pour quelle équipe le coach cherche. Elle le lui
     demande, une fois, et ne montre rien d'autre. Deux réponses : ajouter cette équipe aux siennes,
     et la Communauté s'ouvrira sur elle ; ou juste rechercher, cette fois, sans rien enregistrer. */
  const CHOIX_ACCUEIL = 'rounded-full px-3 py-1.5 text-sm ring-1 ring-inset ring-filet transition-colors hover:bg-primary/5 aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:ring-primary';
  const LOUPE = '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.34-4.34"/>';
  const pastillesAccueil = (noms, quoi) => noms.map((nom) => `<button type="button" class="${CHOIX_ACCUEIL}" data-accueil="${quoi}" aria-pressed="false">${nom}</button>`).join('');
  const accueil = noeud(`<section class="mq-accueil border border-filet bg-card" aria-labelledby="mq-accueil-titre">
    <h2 id="mq-accueil-titre" class="font-serif">Pour quelle équipe cherchez-vous ?</h2>
    <p class="mq-accueil-sous text-muted-foreground" id="mq-accueil-cat">Catégorie</p>
    <div class="mq-accueil-choix" role="group" aria-labelledby="mq-accueil-cat">${pastillesAccueil(CATEGORIES, 'cat')}</div>
    <p class="mq-accueil-sous text-muted-foreground" id="mq-accueil-niv">Niveau</p>
    <div class="mq-accueil-choix" role="group" aria-labelledby="mq-accueil-niv">${pastillesAccueil(NIVEAUX, 'niv')}</div>
    <div class="mq-accueil-gestes">
      <div>
        <button type="button" class="mq-accueil-geste bg-primary text-primary-foreground" data-accueil-geste="ajouter" aria-describedby="mq-accueil-ajouter">${svg(PLUS)}Ajouter à mes équipes</button>
        <p class="text-muted-foreground" id="mq-accueil-ajouter">La Communauté s’ouvrira sur elle.</p>
      </div>
      <div>
        <button type="button" class="mq-accueil-geste border border-filet-fort text-foreground" data-accueil-geste="chercher" aria-describedby="mq-accueil-chercher">${svg(LOUPE)}Juste rechercher</button>
        <p class="text-muted-foreground" id="mq-accueil-chercher">Pour cette fois, sans l’ajouter.</p>
      </div>
    </div>
    <button type="button" class="mq-accueil-tard text-muted-foreground" data-accueil-geste="tout">Tout voir, sans choisir</button>
  </section>`);
  contenu.prepend(accueil);
  let premiereEquipe = { cat: null, niv: null };
  const peinsAccueil = () => {
    accueil.querySelectorAll('[data-accueil]').forEach((b) => b.setAttribute('aria-pressed', String(premiereEquipe[b.dataset.accueil] === b.textContent)));
    accueil.querySelectorAll('.mq-accueil-geste').forEach((b) => { b.disabled = !(premiereEquipe.cat && premiereEquipe.niv); });
  };
  accueil.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.accueil) { premiereEquipe[b.dataset.accueil] = b.textContent; peinsAccueil(); return; }
    if (b.dataset.accueilGeste === 'ajouter') {
      etat.equipes = [{ ...premiereEquipe }];
      etat.cochees = [cleEquipe(premiereEquipe)];
      message(`<b>${premiereEquipe.cat} · ${premiereEquipe.niv} ajoutée à Mes équipes</b>La Communauté s’ouvrira sur elle.`);
    } else if (b.dataset.accueilGeste === 'chercher') {
      etat.categories = [premiereEquipe.cat];
      etat.niveaux = [premiereEquipe.niv];
    }
    etat.premiere = false;
    premiereEquipe = { cat: null, niv: null };
    filtre(); dessine(); scrollTo(0, 0);
  });
  grillePhases.classList.add('mq-phases');
  /* Là où il y a la largeur, les tuiles de l'application s'ouvrent à la taille qu'elle leur donne,
     sous la barre et au-dessus de ce qu'on trouve, pour les séances comme pour les situations.
     La phase touchée, elles se rangent dans la barre et y restent le sélecteur.
     Au téléphone, la phase se demande sur tout l'écran, une tuile par ligne : la question
     accueille l'entrée dans le mode Situations, et l'étape de la phase la rouvre. */
  const demande = noeud(`<div class="mq-demande text-foreground" id="mq-demande">
    <h2 class="font-serif">Quelle phase travaillez-vous ?</h2>
    <button type="button" class="mq-toutes" data-toutes-phases>Toutes les phases</button>
  </div>`);
  if (!LARGE) contenu.before(demande);
  let phasesIci = false; // les tuiles à leur taille, en tête de ce qu'on trouve
  /* Le choix se voit : les tuiles glissent de la page jusqu'à leur place dans la barre. */
  function glisse(faire) {
    const anime = racine.classList.contains('mq-phases-grand') && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!anime) { faire(); return; }
    tuiles.forEach((tuile) => { tuile.style.viewTransitionName = `mq-${tuile.dataset.phase}`; });
    document.startViewTransition(faire).finished.finally(() => tuiles.forEach((tuile) => { tuile.style.viewTransitionName = ''; }));
  }
  const enPreparation = seancesSeules.filter((b) => b !== puceDispositif);
  entete.classList.add('mq-titre-seances');
  const filtresDuTitre = noeud('<div class="mq-filtres-titre"></div>');
  entete.append(filtresDuTitre);
  /* Le groupe mis en avant a son rayon, en tête de ce qu'on trouve : son logo en grand, sa phrase,
     de quoi ne voir que lui et, s'il y a la place, un aperçu de ce qu'il propose pour les critères
     du moment. Choisi, il se replie en un bandeau allumé, qui dit comment s'en servir et rend la
     main à tout le monde. */
  const zoneRayon = noeud('<div class="mq-rayon-zone"></div>');
  grillePhases.before(zoneRayon);
  const lienAide = `<button type="button" class="mq-comite-aide" data-aide-comite aria-haspopup="dialog">Comment s’en servir${svg(DROITE)}</button>`;
  function rayonComite(apercus) {
    const quoi = etat.situations ? 'situations' : 'séances';
    if (etat.source === 'comite') {
      return `<section class="mq-rayon mq-rayon--pris border" aria-label="Les ${quoi} du Comité de Gironde">
        <img src="${LOGO_COMITE}" alt="">
        <p class="mq-rayon-dit"><b class="font-serif">Comité de Gironde</b><span class="text-muted-foreground">Vous ne voyez que ses ${quoi}.</span></p>
        ${lienAide}
        <button type="button" class="mq-geste ${CONTOUR} bg-card" data-source="">${svg(CROIX)}Revenir à tout le monde</button>
      </section>`;
    }
    return `<section class="mq-rayon border border-filet-fort bg-card" aria-label="Groupe mis en avant">
      <img src="${LOGO_COMITE}" alt="">
      <div class="mq-rayon-texte">
        <p class="mq-rayon-sur">Mis en avant</p>
        <h2 class="font-serif">Comité de Gironde</h2>
        <p class="mq-rayon-phrase text-muted-foreground"><span class="mq-rayon-long">Des séances modèles pour accompagner les entraîneurs qui débutent.</span><span class="mq-rayon-court">Séances modèles pour débuter</span></p>
        <div class="mq-rayon-gestes">
          ${apercus.length ? `<button type="button" class="mq-geste ${PLEIN}" data-source="comite">Voir ses ${quoi}${svg(DROITE)}</button>` : '<p class="mq-rayon-rien text-muted-foreground">Rien de lui pour ces critères.</p>'}
          ${lienAide}
        </div>
      </div>
      ${apercus.length ? `<ul class="mq-rayon-apercus" aria-label="Un aperçu de ses ${quoi}">${apercus.join('')}</ul>` : ''}
    </section>`;
  }
  /* Chaque chose à sa place, selon l'affichage et la taille de l'écran. Dans la version proposée,
     les tuiles des phases sont en tête de la page tant qu'aucune phase n'est choisie, puis dans
     la barre (au téléphone, sous la question, que l'étape de la phase rouvre), et les filtres des
     séances au bout de leur titre : « En préparation » partout, le dispositif là où il n'est pas
     une étape de la barre. Dans les autres affichages, tout reste où l'application le met. Rien ne
     bouge qui est déjà où il faut : un bouton qu'on vient d'actionner garde la main. */
  function range(deuxModes, ouPhases) {
    if (ouPhases === 'page') {
      // au-dessus des séances ; au-dessus des situations, c'est leur écran qui les accueille
      if (!etat.situations) { if (zoneRayon.previousElementSibling !== grillePhases) zoneRayon.before(grillePhases); }
      else if (grillePhases.parentElement === etapePhases) grillePhases.remove();
    } else if (ouPhases === 'barre') { if (grillePhases.parentElement !== etapePhases) etapePhases.append(grillePhases); }
    else if (ouPhases === 'demande') { if (grillePhases.parentElement !== demande) demande.firstElementChild.after(grillePhases); }
    else if (zoneRayon.nextElementSibling !== grillePhases) zoneRayon.after(grillePhases);
    const auTitre = LARGE ? seancesSeules : enPreparation, ou = deuxModes ? filtresDuTitre : defile;
    if (auTitre.every((e) => e.parentElement === ou)) return;
    if (deuxModes) filtresDuTitre.append(...auTitre); else defile.append(puceCategories, ...seancesSeules);
  }

  const typeEtMotsCles = (situation, classe, balise = 'p', avecType = true) => `<${balise} class="${classe}">${avecType ? `<b class="text-primary">${echappe(situation.type)}</b>` : ''}${situation.tags.slice(0, 4).map((tag) => `<span class="text-muted-foreground">#${echappe(tag)}</span>`).join('')}</${balise}>`;
  const nomEntier = ({ seance, situation }) => `${situation.titreDuModele ? situation.type : situation.titre}, séance « ${seance.theme} », ${seance.categories.join(', ')}`;
  const etats = (situation) => {
    const gardee = etat.gardees.includes(situation.id), copiee = situation.id === etat.copiee;
    return gardee || copiee ? `<p class="mq-pile-etats">${gardee ? `<span class="border border-filet bg-card text-foreground">${svg(COEUR)}En favori</span>` : ''}${copiee ? `<span class="border border-filet bg-card text-foreground">${svg(COCHE)}Copiée</span>` : ''}</p>` : '';
  };
  const leTexte = (situation) => (texteDe(situation) || `<div class="mq-fc-texte">${MUETTE}</div>`).replace(' data-coupe', '');
  /* La carte de la pile : le schéma d'abord, puis le type de la situation, sa séance et tout son
     texte, qui défile dans la carte. Sans schéma, le texte a toute la carte. */
  function cartePile({ seance, situation }, dessous = false) {
    const dessus = dessous ? '' : `<button type="button" class="mq-pile-grand border border-filet bg-card text-foreground hover:bg-accent/50" data-lire="${situation.id}" aria-label="Lire en grand">${svg(AGRANDIR)}</button>
        <span class="mq-pile-avis mq-pile-avis--garde bg-primary text-primary-foreground" aria-hidden="true">En favori</span><span class="mq-pile-avis mq-pile-avis--passe" aria-hidden="true">Passer</span>`;
    return `<article class="${COQUE} mq-pile-carte${situation.image ? '' : ' mq-pile-sans'}${dessous ? ' mq-pile-dessous" aria-hidden="true" inert' : ` mq-ici" data-pile="${situation.id}" aria-label="${echappe(nomEntier({ seance, situation }))}"`}>
      ${situation.image ? `<div class="mq-pile-schema bg-secondary">${schema(situation, 'draggable="false"')}${etats(situation)}${dessus}</div>` : dessus}
      <div class="mq-pile-fond">
        ${situation.image ? '' : etats(situation)}
        ${typeEtMotsCles(situation, 'mq-pile-type')}
        ${tete(seance, echappe(seance.theme))}
        ${leTexte(situation)}
      </div>
    </article>`;
  }
  /* Une case de la grille : le type et les mots-clés, le thème de la séance, ses catégories, le
     schéma. La toucher ouvre la situation ; son cœur la range dans les favoris sans quitter la grille. */
  function caseGrille({ seance, situation }) {
    const gardee = etat.gardees.includes(situation.id), avecType = !etat.type || AFFICHABLE[etat.type].types.length > 1;
    return `<div class="mq-grille-case">
      <button type="button" class="${COQUE} mq-situation${situation.id === etat.choisie ? ' mq-ici' : ''}" data-ouvrir="${situation.id}" aria-label="${echappe(nomEntier({ seance, situation }))}">
        <span class="mq-situation-tete">
          ${avecType || situation.tags.length ? typeEtMotsCles(situation, 'mq-grille-type', 'span', avecType) : ''}
          ${situation.titreDuModele ? '' : `<span class="mq-grille-titre">${echappe(situation.titre)}</span>`}
          <span class="mq-situation-theme font-serif font-semibold tracking-[-0.015em]">${echappe(seance.theme)}</span>
          <span class="mq-situation-ages">${ages(seance)}<span class="${PASTILLE}">${echappe(seance.niveau)}</span></span>
        </span>
        <span class="mq-situation-schema bg-secondary">${schema(situation)}${situation.id === etat.copiee ? `<span class="mq-situation-copiee border border-filet bg-card text-foreground">${svg(COCHE)}Copiée</span>` : ''}</span>
      </button>
      <button type="button" class="mq-grille-garde border border-filet-fort bg-card text-foreground" data-garder="${situation.id}" aria-pressed="${gardee}" aria-label="${gardee ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${svg(COEUR)}</button>
    </div>`;
  }
  let tri = null, vientDeGarder = false, avantPile = 'grille'; // avantPile : d'où l'on a ouvert « une par une », la grille ou les favoris
  /* La grille n'a pas de pages : elle montre un premier lot, puis la suite à mesure qu'on descend. */
  const LOT = 36;
  let montrees = 0, ouGrille = null; // ouGrille : où placer la grille au prochain dessin ('choisie', 'haut', ou là où elle était)
  const centre = (ceQuiDefile) => {
    const c = ceQuiDefile.querySelector('.mq-grille .mq-ici')?.parentElement;
    if (!c) return;
    const cadre = ceQuiDefile.getBoundingClientRect(), r = c.getBoundingClientRect();
    if (r.top < cadre.top || r.bottom > cadre.bottom) ceQuiDefile.scrollTop += r.top - cadre.top - Math.max(12, (cadre.height - r.height) / 2);
  };
  const ceQuiDefile = () => tri?.querySelector('.mq-defile') ?? tri?.querySelector('.mq-grille') ?? null;
  const verrouille = () => { racine.style.overflow = presentation || tri ? 'hidden' : ''; };
  /* Le niveau qui passe devant se dit à côté du titre de ce qu'on trouve. */
  const TRI = svg('<path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="M11 4h10"/><path d="M11 8h7"/><path d="M11 12h4"/>');
  const ditLeTri = () => {
    const niveaux = [...new Set([...equipesCochees().map((e) => e.niv), ...etat.niveaux])];
    return niveaux.length === 1 ? `Niveau ${niveaux[0].toLowerCase()} d’abord` : etat.niveaux.length ? 'Les niveaux demandés d’abord' : 'Le niveau de vos équipes d’abord';
  };
  const aucune = () => `<div class="mq-pile-fin border border-dashed border-filet-fort">
        <p class="mq-pile-fin-titre font-serif font-semibold">${etat.mots.trim() ? `Aucune situation pour « ${echappe(etat.mots.trim())} ».` : 'Aucune situation pour ces critères.'}</p>
        <p class="text-muted-foreground">${etat.mots.trim() ? 'Essayez un autre mot, ou élargissez les filtres.' : 'Élargissez le type de situation, la phase de jeu ou la catégorie.'}</p>
        <div class="mq-pile-gestes"><button type="button" class="mq-geste ${CONTOUR}" data-tout-effacer>Tout effacer</button></div>
      </div>`;
  /* Un aperçu, dans le rayon du groupe mis en avant : une de ses situations, ou une de ses séances. */
  const apercuSituation = ({ seance, situation }) => `<li><button type="button" class="mq-apercu border border-filet bg-card" data-ouvrir="${situation.id}" aria-label="${echappe(nomEntier({ seance, situation }))}"><span class="mq-apercu-schema bg-secondary">${schema(situation, '')}</span><span class="mq-apercu-nom"><b class="text-primary">${echappe(situation.type)}</b><span>${echappe(situation.titreDuModele ? seance.theme : situation.titre)}</span></span></button></li>`;
  const apercuSeance = (seance) => `<li><a class="mq-apercu mq-apercu--seance border border-filet bg-card" href="${adresse(seance)}"><span class="mq-apercu-theme font-serif font-semibold">${echappe(seance.theme)}</span><span class="mq-situation-ages">${ages(seance)}<span class="${PASTILLE_PHASE}">${dessinDe(seance.phase)}${PHASES[seance.phase]}</span></span></a></li>`;
  /* La situation ouverte à côté de la grille : son schéma, tout son texte, la séance d'où elle vient.
     En tête, de quoi passer à la précédente ou à la suivante, la lire en grand et refermer ; au
     pied, le cœur des favoris et la copie. */
  function voletDe({ seance, situation }, i, total, neuf) {
    const favori = etat.gardees.includes(situation.id);
    const rond = (attributs, nom, dessin, eteint = false) => `<button type="button" class="mq-panneau-rond text-foreground hover:bg-accent/50" ${attributs} aria-label="${nom}" title="${nom}"${eteint ? ' disabled' : ''}>${svg(dessin)}</button>`;
    return `<aside class="${COQUE} mq-panneau${neuf ? ' mq-panneau--neuf' : ''}" data-volet="${situation.id}" aria-label="${echappe(nomEntier({ seance, situation }))}">
      <header class="mq-panneau-tete border-b border-filet">
        ${rond('data-volet-pas="-1"', 'Situation précédente', GAUCHE, i === 0)}
        ${rond('data-volet-pas="1"', 'Situation suivante', DROITE, i === total - 1)}
        <span class="mq-panneau-rang font-mono text-muted-foreground">${nombreDe(i + 1)} / ${nombreDe(total)}</span>
        ${rond(`data-lire="${situation.id}"`, 'Lire en grand', AGRANDIR)}
        ${rond('data-volet-ferme', 'Fermer', CROIX)}
      </header>
      <div class="mq-panneau-corps" tabindex="-1">
        ${situation.image ? `<div class="mq-panneau-schema bg-secondary">${schema(situation, '')}</div>` : ''}
        ${typeEtMotsCles(situation, 'mq-pile-type')}
        ${leTexte(situation)}
        <div class="mq-panneau-seance border-t border-filet">
          <p class="mq-panneau-vient text-muted-foreground">${svg(SEANCE)}Dans la séance</p>
          ${tete(seance, echappe(seance.theme))}
          <a class="mq-panneau-lien" href="${adresse(seance, situation)}">Ouvrir la séance${svg(DROITE)}</a>
        </div>
      </div>
      <footer class="mq-fc-gestes border-t border-filet">
        <button type="button" class="mq-geste mq-geste-favori ${CONTOUR}" data-garder="${situation.id}" aria-pressed="${favori}">${svg(COEUR)}${favori ? 'Dans vos favoris' : 'Ajouter aux favoris'}</button>
        ${boutonCopier(situation)}
      </footer>
    </aside>`;
  }
  /* Là où il y a la largeur : ce qu'on trouve est une grille, sous le rayon du groupe mis en avant,
     et tout cela défile ensemble. Une situation touchée s'ouvre à côté ; la grille reste là pour
     passer à une autre. Le bouton des favoris, au bout du titre, ne montre plus qu'eux. */
  let ficheDessinee = null;
  function ecranDesRayons(toutes) {
    // les favoris se regardent à part, quels que soient les filtres
    const favoris = etat.vue === 'cote', trouvees = favoris ? misesDeCote() : toutes, total = trouvees.length, nFavoris = etat.gardees.length;
    const i = trouvees.findIndex((t) => t.situation.id === etat.fiche);
    if (i < 0) etat.fiche = null;
    const neuf = i >= 0 && ficheDessinee === null;
    ficheDessinee = etat.fiche;
    const type = etat.type ? AFFICHABLE[etat.type].nom : null, phase = etat.phase ? PHASES[etat.phase] : null;
    const nom = favoris ? 'Vos favoris' : type && phase ? `${type}, ${phase.toLowerCase()}` : type ?? phase ?? (etat.source ? 'Les situations du Comité' : 'Toutes les situations');
    const devant = duNiveau(), trie = !favoris && trouvees.some((t) => devant(t.seance));
    const enTete = `<header class="mq-resultats-tete">
        <h2 class="${titre.className}">${echappe(nom)}</h2>
        <p class="${nombre.className}">${pluriel(total, 'situation')}</p>
        ${trie ? `<p class="mq-note-tri text-muted-foreground">${TRI}${ditLeTri()}</p>` : ''}
        ${LARGE && !favoris ? `<button type="button" class="${PUCE}${type ? ` ${PUCE_ACTIVE.join(' ')}` : ''} mq-filtre-type" data-menu="type" aria-haspopup="menu" aria-expanded="false"><span>${echappe(type ?? NOMS_FILTRES.type)}</span>${svg(CHEVRON)}</button>` : ''}
        <button type="button" class="${PUCE} mq-favoris" data-de-cote aria-pressed="${favoris}"${nFavoris ? ` aria-label="Favoris : ${pluriel(nFavoris, 'situation')}"` : ''}>${svg(COEUR)}Favoris<b class="font-mono${vientDeGarder ? ' mq-neuve' : ''}"${nFavoris ? '' : ' hidden'}>${nFavoris}</b></button>
      </header>`;
    const corps = total ? `<div class="mq-grille">${trouvees.slice(0, favoris ? total : montrees).map(caseGrille).join('')}</div>`
      : favoris ? `<div class="mq-pile-fin border border-dashed border-filet-fort">
        <p class="mq-pile-fin-titre font-serif font-semibold">Aucun favori pour l’instant.</p>
        <p class="text-muted-foreground">Touchez le cœur d’une situation : elle se retrouvera ici.</p>
        <div class="mq-pile-gestes"><button type="button" class="mq-geste ${PLEIN}" data-de-cote>Voir les situations</button></div>
      </div>` : aucune();
    return `<section class="mq-tri mq-rayons${etat.fiche ? ' mq-fiche-ouverte' : ''} text-foreground" aria-label="${favoris ? 'Vos situations favorites' : 'Situations'}">
      <div class="mq-defile" tabindex="-1">
        ${!favoris && phasesIci ? '<div class="mq-phases-ici"></div>' : ''}
        ${favoris ? '' : rayonComite(trouvees.filter((t) => t.seance.groupe === 'comite' && t.situation.image).slice(0, 4).map(apercuSituation))}
        ${enTete}
        ${corps}
      </div>
      ${etat.fiche ? `<button type="button" class="mq-panneau-voile" data-volet-ferme aria-label="Fermer la situation" tabindex="-1"></button>${voletDe(trouvees[i], i, total, neuf)}` : ''}
    </section>`;
  }
  /* Au téléphone, une situation touchée s'ouvre sur tout l'écran, comme Présenter : une seule à la
     fois, avec tout son texte ; on la passe ou on la garde en favori, d'un glissement du doigt ou
     d'un bouton, et la suivante est déjà dessous. Une barre dit où l'on en est. */
  function ecranDuTri(toutes) {
    if (etat.vue !== 'pile') return ecranDesRayons(toutes);
    const trouvees = trouveesIci, total = trouvees.length, i = rangDansLaPile(trouvees), cote = misesDeCote(), vus = Math.min(i + 1, total);
    const avancee = `<div class="mq-avancee mq-tri-avancee" role="progressbar" aria-label="Situations vues" aria-valuemin="1" aria-valuemax="${Math.max(1, total)}" aria-valuenow="${Math.max(1, vus)}"><span class="bg-muted-foreground/30"><span class="bg-primary" style="width:${total ? ((vus / total) * 100).toFixed(2) : 0}%"></span></span></div>`;
    const rang = `<span class="mq-tri-compte font-mono text-muted-foreground">${nombreDe(vus)} / ${nombreDe(total)}</span>`;
    // ce qu'on parcourt : les favoris, ou la phase et le type choisis
    const quoi = avantPile === 'cote' ? 'Vos favoris' : [etat.phase && PHASES[etat.phase], etat.type && AFFICHABLE[etat.type].nom].filter(Boolean).join(', ') || 'Situations';
    const enTete = `<div class="mq-tri-tete"><button type="button" class="mq-tri-rond ${CONTOUR}" data-tri-ferme aria-label="Fermer">${svg(CROIX)}</button><p class="mq-tri-titre"><b class="font-serif">${echappe(quoi)}</b>${i < total ? rang : ''}</p>
        <button type="button" class="mq-tri-cote ${CONTOUR}" data-de-cote aria-label="${cote.length ? `Favoris : ${pluriel(cote.length, 'situation')}` : 'Favoris : aucun pour l’instant'}">${svg(COEUR)}<b class="font-mono${vientDeGarder ? ' mq-neuve' : ''}"${cote.length ? '' : ' hidden'}>${cote.length}</b></button>
      </div>${avancee}`;
    const ecran = (corps) => `<section class="mq-tri mq-tri--pile mq-tri--plein bg-background text-foreground" aria-label="Situations, une par une">${enTete}${corps}</section>`;
    if (!total) return ecran(`<div class="mq-tri-corps"><div class="mq-tri-scene">${aucune()}</div></div>`);
    let scene;
    if (i >= total) {
      scene = `<div class="mq-pile-fin border border-dashed border-filet-fort">
        <p class="mq-pile-fin-titre font-serif font-semibold">Vous avez tout vu.</p>
        <p class="text-muted-foreground">${pluriel(total, 'situation')} passée${total > 1 ? 's' : ''} en revue, ${cote.length ? nombreDe(cote.length) : 'aucune'} en favori.</p>
        <div class="mq-pile-gestes">
          ${cote.length && avantPile !== 'cote' ? `<button type="button" class="mq-geste ${PLEIN}" data-de-cote>Voir mes favoris</button>` : ''}
          <button type="button" class="mq-geste ${CONTOUR}" data-pile-geste="recommencer">Reprendre au début</button>
          <button type="button" class="mq-geste ${CONTOUR}" data-pile-geste="revenir">Revenir à la dernière</button>
        </div>
      </div>`;
    } else {
      const ici = trouvees[i].situation, gardee = etat.gardees.includes(ici.id), copiee = ici.id === etat.copiee;
      const garder = gardee ? 'retirer' : 'garder', nomGarder = gardee ? 'Retirer' : 'En favori';
      const cartes = `<div class="mq-pile-scene" data-reste="${Math.min(2, total - 1 - i)}">
        ${trouvees[i + 1] ? cartePile(trouvees[i + 1], true) : ''}
        ${cartePile(trouvees[i])}
      </div>`;
      // sous la carte : revenir, passer, ranger dans les favoris, copier
      scene = `${cartes}
      <div class="mq-pile-gestes">
        <button type="button" class="mq-tri-rond ${CONTOUR}" data-pile-geste="revenir" aria-label="Revenir à la précédente"${i === 0 ? ' disabled' : ''}>${svg(REVENIR)}</button>
        <button type="button" class="mq-geste ${CONTOUR}" data-pile-geste="passer">Passer</button>
        <button type="button" class="mq-geste ${gardee ? CONTOUR : PLEIN}" data-pile-geste="${garder}" aria-label="${gardee ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${svg(COEUR)}${nomGarder}</button>
        <button type="button" class="mq-tri-rond ${CONTOUR}" data-copier="${ici.id}" aria-pressed="${copiee}" aria-label="${copiee ? 'Situation copiée' : 'Copier la situation'}">${svg(copiee ? COCHE : COPIE)}</button>
      </div>`;
    }
    return ecran(`<div class="mq-tri-corps"><div class="mq-tri-scene">${scene}</div></div>`);
  }
  /* Montre le mode Situations dans la page, ou le retire. Les vues qui défilent gardent leur place. */
  function montreLeTri(ouvert, trouvees) {
    const actif = tri?.contains(document.activeElement) ? document.activeElement : null;
    if (!ouvert) { tri?.remove(); tri = null; fermeMenu(); verrouille(); return; }
    const haut = ceQuiDefile()?.scrollTop ?? null;
    // la fiche ouverte à côté, redessinée, reste où on la lisait
    const volet = tri?.querySelector('.mq-panneau'), lu = volet?.dataset.volet === etat.fiche ? volet.querySelector('.mq-panneau-corps').scrollTop : 0;
    // l'écran est redessiné d'un bloc : le bouton qui avait la main la retrouve
    const dansLeVolet = Boolean(actif?.closest('.mq-panneau'));
    const [nom, valeur] = Object.entries(actif?.dataset ?? {})[0] ?? [];
    const lequel = nom ? `[data-${nom.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${valeur}"]` : null;
    if (etat.vue === 'grille') montrees = Math.max(LOT, montrees, trouvees.findIndex((t) => t.situation.id === etat.choisie) + 1 + LOT / 2);
    const neuf = noeud(ecranDuTri(trouvees));
    if (tri) tri.replaceWith(neuf); else { laPage.append(neuf); scrollTo({ top: 0, behavior: 'instant' }); }
    tri = neuf; verrouille();
    tri.querySelector('.mq-phases-ici')?.append(grillePhases);
    const grilleDuTri = tri.querySelector('.mq-grille'), defilant = ceQuiDefile();
    if (defilant) {
      if (ouGrille !== 'haut' && haut !== null) defilant.scrollTop = haut;
      if (ouGrille === 'choisie') centre(defilant);
    }
    if (grilleDuTri && etat.vue === 'grille') {
      defilant.addEventListener('scroll', () => {
        if (montrees >= trouvees.length || defilant.scrollTop + defilant.clientHeight < defilant.scrollHeight - 1200) return;
        grilleDuTri.insertAdjacentHTML('beforeend', trouvees.slice(montrees, montrees + LOT).map(caseGrille).join(''));
        montrees += LOT;
      }, { passive: true });
    }
    ouGrille = null;
    const nouveauVolet = tri.querySelector('.mq-panneau');
    if (nouveauVolet && lu) nouveauVolet.querySelector('.mq-panneau-corps').scrollTop = lu;
    if (lequel) ((dansLeVolet && nouveauVolet) || tri).querySelector(`${lequel}:not(:disabled)`)?.focus({ preventScroll: true });
  }
  /* Dans la version proposée, les situations ne se montrent pas dans la liste de la page : elles ont leur mode. */
  const AFFICHAGES = { fiches: lesFiches, liste: listeEtFiche, mur, cartes: lesCartes, complete: fichesCompletes, pile: () => '' };
  const affichageChoisi = () => (AFFICHAGES[etat.affichage] ? etat.affichage : 'complete');

  /* Les pages : la pagination de l'application, redessinée pour ce qui est trouvé. Rend le rang du
     premier et du dernier résultat de la page. */
  function feuillette(total, parPage) {
    const derniere = Math.max(1, Math.ceil(total / parPage));
    etat.page = Math.min(Math.max(1, Number(etat.page) || 1), derniere);
    pages.style.display = derniere > 1 ? '' : 'none';
    const bouton = (modele, page, eteint) => {
      const li = noeud(modele), b = li.querySelector('button');
      b.dataset.page = page; b.setAttribute('aria-disabled', String(eteint));
      ['pointer-events-none', 'opacity-50'].forEach((c) => b.classList.toggle(c, eteint));
      b.classList.toggle('cursor-pointer', !eteint);
      return li;
    };
    const numero = (page) => {
      const li = noeud(page === etat.page ? PAGE_ICI : PAGE_AUTRE), b = li.querySelector('button');
      b.dataset.page = page; b.textContent = page;
      return li;
    };
    const numeros = [...new Set([1, etat.page - 1, etat.page, etat.page + 1, derniere])].filter((n) => n >= 1 && n <= derniere).sort((a, b) => a - b);
    const elements = [bouton(PAGE_AVANT, etat.page - 1, etat.page === 1)];
    numeros.forEach((n, k) => { if (k && n - numeros[k - 1] > 1) elements.push(noeud(PAGE_POINTS)); elements.push(numero(n)); });
    elements.push(bouton(PAGE_APRES, etat.page + 1, etat.page === derniere));
    listePages.replaceChildren(...elements);
    return [(etat.page - 1) * parPage, Math.min(total, etat.page * parPage)];
  }

  let trouveesIci = [], affichageDessine = null, typeDessine;
  /* Le champ de l'en-tête. Au téléphone, la loupe l'ouvre par-dessus le titre ; la croix le vide et le referme. */
  const champ = document.querySelector('input[aria-label="Rechercher une séance"]'), loupe = document.querySelector('button[aria-label="Rechercher"]');
  const efface = document.createElement('button');
  efface.type = 'button'; efface.className = 'mq-efface text-muted-foreground'; efface.setAttribute('aria-label', 'Effacer la recherche'); efface.innerHTML = svg(CROIX); efface.hidden = true;
  champ.parentElement.append(efface);
  champ.closest('label').parentElement.parentElement.classList.add('mq-recherche');
  let attente = 0;
  const cherche = () => { clearTimeout(attente); etat.mots = champ.value; filtre(); redessine(); };
  champ.addEventListener('input', () => { clearTimeout(attente); attente = setTimeout(cherche, 140); });
  champ.addEventListener('blur', () => { if (!champ.value) { racine.classList.remove('mq-cherche'); efface.hidden = true; } });
  efface.addEventListener('click', () => { champ.value = ''; racine.classList.remove('mq-cherche'); cherche(); });
  loupe?.addEventListener('click', () => { racine.classList.add('mq-cherche'); efface.hidden = false; champ.focus(); });

  function dessine() {
    if (etat.type && !AFFICHABLE[etat.type]) etat.type = null;
    etat.mots ??= '';
    if (champ.value !== etat.mots && document.activeElement !== champ) champ.value = etat.mots;
    champ.placeholder = etat.situations ? 'Un mot du texte, un thème, un mot-clé…' : 'Thème, objectif, mot-clé…';
    champ.setAttribute('aria-label', etat.situations ? 'Rechercher une situation' : 'Rechercher une séance');
    if (champ.value) racine.classList.add('mq-cherche');
    efface.hidden = !champ.value && !racine.classList.contains('mq-cherche');
    if (!['pile', 'grille', 'cote'].includes(etat.vue) || (LARGE && etat.vue === 'pile')) etat.vue = VUE_DE_BASE;
    const affichage = affichageChoisi(), deuxModes = affichage === 'pile';
    if (!deuxModes) {
      // les cinq autres affichages n'ont pas « toutes les situations » : un type, ou les séances
      if (etat.situations && !etat.type) etat.type = TYPES[0].cle;
      if (!etat.situations) etat.type = null;
    }
    // la première visite ne montre que sa question
    const premiere = deuxModes && Boolean(etat.premiere);
    racine.classList.toggle('mq-premiere', premiere);
    if (premiere) peinsAccueil();
    const enSituations = etat.situations && !premiere;
    racine.classList.toggle('mq-deux-modes', deuxModes);
    racine.classList.toggle('mq-mode-situations', deuxModes && enSituations);
    modes.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.mode === 'situations') === enSituations)));
    // une équipe cochée est une équipe du coach ; les phases sont celles des catégories cherchées
    etat.cochees = etat.cochees.filter((cle) => etat.equipes.some((e) => cleEquipe(e) === cle));
    const cherchees = categoriesCherchees(), famille = deuxModes ? phasesPour(cherchees) : null;
    if (famille && etat.phase && !famille.includes(etat.phase)) etat.phase = [VERS_JEUNES[etat.phase], VERS_GRANDS[etat.phase]].find((p) => famille.includes(p)) ?? null;
    racine.classList.toggle('mq-source', deuxModes && Boolean(etat.source));
    // au téléphone, les situations demandent d'abord la phase, tant qu'on n'a rien cherché ; l'étape de la phase la redemande
    const question = deuxModes && !LARGE && !premiere && (etat.demandePhase || (enSituations && !etat.phase && !etat.toutesPhases && !etat.mots && etat.vue === 'grille'));
    racine.classList.toggle('mq-question-ouverte', question);
    // là où il y a la largeur, les tuiles gardent leur taille tant qu'aucune phase n'est choisie
    const enGrand = deuxModes && LARGE && !premiere && !etat.phase && !etat.toutesPhases;
    racine.classList.toggle('mq-phases-grand', enGrand);
    phasesIci = enGrand;
    range(deuxModes, !deuxModes ? null : enGrand ? 'page' : LARGE ? 'barre' : 'demande');
    const retenues = deuxModes ? classe(SEANCES.filter((s) => garde(s))) : SEANCES.filter((s) => garde(s));
    const nDevant = deuxModes ? retenues.filter(duNiveau()).length : 0;
    const horsPhase = SEANCES.filter((s) => garde(s, true));
    const nomPhase = etat.phase ? PHASES[etat.phase] : null;

    // la rangée
    rangee.querySelectorAll('[data-type]').forEach((b) => {
      const choisi = (b.dataset.type || null) === (enSituations ? etat.type : null);
      b.setAttribute('aria-pressed', String(choisi));
      PUCE_ACTIVE.forEach((c) => b.classList.toggle(c, choisi));
      const compte = b.querySelector('.mq-compte');
      if (compte) { const n = combien(retenues, b.dataset.type); compte.textContent = nombreDe(n); b.classList.toggle('mq-vide', n === 0 && !choisi); }
    });
    // le choix fait revient sous les yeux dans sa rangée, sans que la page remonte à chaque dessin
    if (typeDessine !== etat.type) { typeDessine = etat.type; if (!deuxModes) rangee.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }

    // les tuiles : celles des catégories cherchées, et leur nombre suit ce qui est affiché
    grillePhases.classList.toggle('mq-tuiles', deuxModes);
    grillePhases.classList.toggle('mq-tuiles-6', deuxModes && !famille);
    grillePhases.style.setProperty('--tuiles', famille?.length ?? 6);
    // sur leur rangée quand elles ne tiennent pas à la suite des équipes
    barreChoix.classList.toggle('mq-barre--deux', TAILLE === 'tablette' || !famille);
    barreChoix.classList.toggle('mq-barre--quatre', famille?.length === 4);
    for (const tuile of tuiles) {
      tuile.classList.toggle('mq-hors', Boolean(famille) && !famille.includes(tuile.dataset.phase));
      tuile.style.order = deuxModes ? (famille ?? TOUTES_LES_PHASES).indexOf(tuile.dataset.phase) : '';
      const dedans = horsPhase.filter((s) => s.phase === tuile.dataset.phase);
      const n = enSituations ? combien(dedans, etat.type) : dedans.length;
      const choisie = tuile.dataset.phase === etat.phase;
      tuile.setAttribute('aria-pressed', String(choisie));
      CLASSES_CHOISIE.forEach((c) => tuile.classList.toggle(c, choisie));
      const compte = [...tuile.children].find((e) => e.tagName === 'SPAN' && e.className.includes('text-[11px]') && !e.hasAttribute('aria-hidden'));
      if (compte) { compte.textContent = pluriel(n, enSituations ? 'situation' : 'séance'); compte.classList.toggle('text-primary', choisie); }
    }

    // le titre, la page et la grille
    let toutes = [];
    if (enSituations) {
      toutes = situationsDe(retenues, etat.type);
      if (affichageDessine && affichageDessine !== affichage) {
        // d'un affichage à l'autre, on reste sur la situation qu'on regardait, sinon au même endroit de la liste
        const i = toutes.findIndex((t) => t.situation.id === etat.choisie);
        const rang = i < 0 ? (affichageDessine === 'pile' ? 0 : (etat.page - 1) * PAR_PAGE[affichageDessine]) : i;
        etat.page = Math.floor(rang / PAR_PAGE[affichage]) + 1;
        if (deuxModes) { etat.pile = toutes[rang]?.situation.id ?? null; etat.vue = VUE_DE_BASE; }
      }
      // les favoris se regardent à part, quels que soient les filtres
      trouveesIci = deuxModes && (etat.vue === 'cote' || (etat.vue === 'pile' && avantPile === 'cote')) ? misesDeCote() : toutes;
      if (!deuxModes) {
        titre.textContent = nomPhase ? `${AFFICHABLE[etat.type].nom}, ${nomPhase.toLowerCase()}` : AFFICHABLE[etat.type].nom;
        nombre.textContent = pluriel(toutes.length, 'situation');
        const [debut, fin] = feuillette(toutes.length, PAR_PAGE[affichage]);
        grille.className = toutes.length ? `mq-vue mq-${affichage}` : GRILLE;
        grille.innerHTML = toutes.length ? AFFICHAGES[affichage](toutes.slice(debut, fin)) : vide(`Aucune situation de ce type ${nomPhase ? 'pour cette phase de jeu' : 'pour ces critères'}.`);
      }
    } else {
      trouveesIci = [];
      titre.textContent = nomPhase ?? (deuxModes && etat.source ? 'Les séances du Comité' : 'Toutes les séances');
      nombre.textContent = pluriel(retenues.length, 'séance');
      const [debut, fin] = feuillette(retenues.length, PAR_PAGE.seances);
      grille.className = GRILLE;
      const cartesDeLaPage = retenues.slice(debut, fin).map(carteDe);
      // là où finissent les séances du niveau des équipes, la liste le dit
      if (nDevant > debut && nDevant < fin) cartesDeLaPage.splice(nDevant - debut, 0, '<p class="mq-suite text-muted-foreground">Ensuite, les autres niveaux et les séances sans niveau</p>');
      grille.innerHTML = cartesDeLaPage.join('') || vide('Aucune séance pour ces critères.');
    }
    affichageDessine = affichage;
    montreLeTri(deuxModes && enSituations, toutes);
    // un texte trop long pour sa fiche s'estompe : la suite se lit en grand
    grille.querySelectorAll('.mq-points, [data-coupe]').forEach((t) => t.classList.toggle('mq-coupe', t.scrollHeight > t.clientHeight + 1));

    // le niveau qui passe devant se dit à côté du titre de la liste
    noteTri.hidden = enSituations || nDevant === 0;
    noteTri.lastChild.textContent = ditLeTri();

    // le rayon du groupe mis en avant, en tête des séances ; au-dessus des situations, il défile avec elles
    const rayonAvaitLaMain = zoneRayon.contains(document.activeElement);
    zoneRayon.innerHTML = deuxModes && !enSituations && !premiere ? rayonComite(retenues.filter((seance) => seance.groupe === 'comite').slice(0, 3).map(apercuSeance)) : '';
    if (rayonAvaitLaMain) zoneRayon.querySelector('[data-source]')?.focus({ preventScroll: true });

    // l'étape des équipes dit les catégories cherchées ; sans aucune, ce qu'elle filtre
    const dites = cherchees.length ? cherchees : etat.niveaux;
    ditesPuce = dites;
    nommePuce();
    puceEquipes.setAttribute('aria-label', dites.length ? `Catégorie et niveau : ${dites.join(', ')}` : 'Catégorie et niveau');
    puceEquipes.classList.toggle('mq-active', dites.length > 0);
    libelle(puceDispositif).textContent = etat.dispositif ?? NOMS_FILTRES.dispositif;
    PUCE_ACTIVE.forEach((c) => puceDispositif.classList.toggle(c, Boolean(etat.dispositif)));

    // les puces : chacune dit ce qu'elle filtre, ou ce qu'on y a choisi
    const choisis = [...etat.categories, ...etat.niveaux];
    libelle(puceCategories).textContent = choisis.length ? choisis.join(' · ') : 'Catégorie et niveau';
    PUCE_ACTIVE.forEach((c) => puceCategories.classList.toggle(c, choisis.length > 0));
    // les étapes de la barre du téléphone : le type pour les situations, le dispositif pour les séances
    const ditsEtapes = { phase: nomPhase ? `${dessinDe(etat.phase)}<span>${nomPhase}</span>` : 'Toutes', type: echappe(etat.type ? AFFICHABLE[etat.type].nom : 'Tous'), dispositif: echappe(etat.dispositif ?? 'Tous') };
    for (const [filtre, etape] of Object.entries(ETAPES)) {
      etape.querySelector('.mq-etape-dit').innerHTML = ditsEtapes[filtre];
      etape.classList.toggle('mq-active', Boolean(etat[filtre]));
      etape.hidden = filtre === (enSituations ? 'dispositif' : 'type');
    }
    ETAPES.phase?.setAttribute('aria-expanded', String(question));
    retiens();
  }
  redessine = dessine;
  const noteTri = noeud(`<p class="mq-note-tri text-muted-foreground" hidden>${TRI} </p>`);
  entete.append(noteTri);
  const vide = (texte) => `<p class="mq-vide-liste">${texte} <button type="button" data-tout-effacer>Tout effacer</button></p>`;

  /* Un filtre qui change ramène au début : à la première page, en haut de la grille, hors des
     favoris, la fiche d'à côté refermée ; une pile finie repart. */
  const filtre = () => { etat.page = 1; etat.fiche = null; if (etat.vue === 'cote') etat.vue = VUE_DE_BASE; if (etat.pile === FIN) etat.pile = null; montrees = 0; ouGrille = 'haut'; };

  // ---------- la fenêtre d'une puce : celle de l'application, feuille au téléphone, bulle ailleurs
  let fenetre = null;
  function ferme() { if (!fenetre) return; fenetre.elements.forEach((e) => e.remove()); fenetre.puce.setAttribute('aria-expanded', 'false'); fenetre = null; }
  function ouvre(puce, prepare) {
    ferme();
    const boite = noeud(G.popover.html), voile = G.popover.voile ? noeud(G.popover.voile) : null;
    fenetre = { puce, elements: [voile, boite].filter(Boolean) };
    if (boite.hasAttribute('data-radix-popper-content-wrapper')) {
      const r = puce.getBoundingClientRect();
      boite.style.transform = `translate(${Math.max(8, Math.min(r.left, innerWidth - 336))}px, ${r.bottom + 8}px)`;
    }
    prepare(boite);
    document.body.append(...fenetre.elements);
    puce.setAttribute('aria-expanded', 'true');
    boite.addEventListener('click', (e) => { if (e.target.closest('button')?.getAttribute('aria-label') === 'Fermer') ferme(); });
    voile?.addEventListener('click', ferme);
  }
  const boutonsDe = (boite, texte) => [...boite.querySelectorAll('button')].filter((b) => b.textContent.trim() === texte);

  function ouvreCategories(puce = puceCategories) {
    ouvre(puce, (boite) => {
      const pastilles = [...boite.querySelectorAll('button[aria-pressed]')];
      const effacer = boutonsDe(boite, 'Effacer'), voir = boutonsDe(boite, 'Voir les séances')[0];
      const peins = () => {
        pastilles.forEach((b) => b.setAttribute('aria-pressed', String([...etat.categories, ...etat.niveaux].includes(b.textContent.trim()))));
        effacer.forEach((b) => { b.disabled = etat.categories.length + etat.niveaux.length === 0; });
        if (voir) voir.textContent = etat.situations ? 'Voir les situations' : 'Voir les séances';
      };
      peins();
      boite.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.hasAttribute('aria-pressed')) {
          const valeur = b.textContent.trim();
          const liste = ['Débutant', 'Intermédiaire', 'Confirmé'].includes(valeur) ? 'niveaux' : 'categories';
          etat[liste] = etat[liste].includes(valeur) ? etat[liste].filter((v) => v !== valeur) : [...etat[liste], valeur];
          filtre(); peins(); dessine();
        } else if (effacer.includes(b)) { etat.categories = []; etat.niveaux = []; filtre(); peins(); dessine(); }
        else if (b === voir) ferme();
      });
    });
  }

  /* « Catégorie et niveau », dans la version proposée : la fenêtre de l'application. Les équipes du coach
     s'y cochent, à plusieurs ; « Une autre » déplie les catégories et les niveaux, et les vide en se
     repliant ; « Ajouter une équipe » en déclare une de plus, qui rejoint Mes équipes. */
  let autreDemandee = false;
  function ouvreEquipes() {
    ouvre(puceEquipes, (boite) => {
      const corps = boite.querySelector('.flex.flex-col.gap-3'), [blocCategories, blocNiveaux] = corps.children;
      const CHOIX_APP = blocCategories.querySelector('button').className, SOUS_TITRE = blocCategories.firstElementChild.className;
      const blocEquipes = noeud(`<div class="flex flex-col gap-1.5"><span class="${SOUS_TITRE}"></span><div class="flex flex-wrap gap-1.5"></div></div>`);
      const gestes = noeud(`<div class="mq-nouvelle-gestes"><button type="button" class="border border-filet-fort text-foreground" data-annuler>Annuler</button><button type="button" class="bg-primary text-primary-foreground" data-valider>Ajouter à mes équipes</button></div>`);
      corps.prepend(blocEquipes);
      corps.append(gestes);
      const effacer = boutonsDe(boite, 'Effacer'), voir = boutonsDe(boite, 'Voir les séances')[0];
      const pastilles = (bloc) => [...bloc.querySelectorAll('button[aria-pressed]')];
      let nouvelle = null; // l'équipe qu'on est en train d'ajouter
      const estOuverte = () => autreDemandee || etat.equipes.length === 0 || etat.categories.length + etat.niveaux.length > 0;
      const peins = () => {
        const autre = estOuverte();
        blocEquipes.firstElementChild.textContent = nouvelle ? 'Nouvelle équipe' : 'Mes équipes';
        blocEquipes.lastElementChild.innerHTML = nouvelle
          ? '<p class="mq-nouvelle-dit text-muted-foreground">Elle rejoint Mes équipes, dans votre compte : la Communauté s’ouvrira sur ce qui est fait pour elle.</p>'
          : `${etat.equipes.map((e) => `<button type="button" class="${CHOIX_APP}" data-equipe="${cleEquipe(e)}" aria-pressed="${etat.cochees.includes(cleEquipe(e))}">${e.cat} · ${e.niv}</button>`).join('')}
            ${etat.equipes.length ? `<button type="button" class="${CHOIX_APP}" data-autre aria-pressed="${autre}">Une autre</button>` : ''}
            <button type="button" class="${CHOIX_APP} mq-ajouter" data-ajouter>${svg(PLUS)}Ajouter une équipe</button>`;
        blocCategories.firstElementChild.textContent = nouvelle ? 'Catégorie' : 'Catégories';
        [blocCategories, blocNiveaux].forEach((bloc) => bloc.classList.toggle('mq-cache', !nouvelle && !autre));
        gestes.classList.toggle('mq-cache', !nouvelle);
        pastilles(blocCategories).forEach((b) => b.setAttribute('aria-pressed', String(nouvelle ? nouvelle.cat === b.textContent : etat.categories.includes(b.textContent))));
        pastilles(blocNiveaux).forEach((b) => b.setAttribute('aria-pressed', String(nouvelle ? nouvelle.niv === b.textContent : etat.niveaux.includes(b.textContent))));
        gestes.lastElementChild.disabled = !(nouvelle?.cat && nouvelle?.niv);
        effacer.forEach((b) => { b.disabled = etat.cochees.length + etat.categories.length + etat.niveaux.length === 0; b.classList.toggle('mq-cache', Boolean(nouvelle)); });
        if (voir) { voir.textContent = etat.situations ? 'Voir les situations' : 'Voir les séances'; voir.parentElement.classList.toggle('mq-cache', Boolean(nouvelle)); }
      };
      peins();
      const bascule = (liste, valeur) => (liste.includes(valeur) ? liste.filter((v) => v !== valeur) : [...liste, valeur]);
      boite.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        // la fenêtre se redessine sous le doigt : le clic ne va pas plus loin, sinon elle se croirait quittée
        e.stopPropagation();
        if (!b || b.getAttribute('aria-label') === 'Fermer') return;
        if (b === voir) { ferme(); return; }
        if (b.dataset.equipe) etat.cochees = bascule(etat.cochees, b.dataset.equipe);
        else if ('autre' in b.dataset) { if (estOuverte()) { autreDemandee = false; etat.categories = []; etat.niveaux = []; } else autreDemandee = true; }
        else if ('ajouter' in b.dataset) nouvelle = { cat: null, niv: null };
        else if ('annuler' in b.dataset) nouvelle = null;
        else if ('valider' in b.dataset) {
          const cle = cleEquipe(nouvelle);
          if (!etat.equipes.some((equipe) => cleEquipe(equipe) === cle)) etat.equipes = [...etat.equipes, nouvelle];
          if (!etat.cochees.includes(cle)) etat.cochees = [...etat.cochees, cle];
          message(`<b>${nouvelle.cat} · ${nouvelle.niv} ajoutée</b>Elle est dans Mes équipes, et cochée ici.`);
          nouvelle = null;
        }
        else if (effacer.includes(b)) { etat.cochees = []; etat.categories = []; etat.niveaux = []; autreDemandee = false; }
        else if (blocCategories.contains(b)) { if (nouvelle) nouvelle.cat = b.textContent; else etat.categories = bascule(etat.categories, b.textContent); }
        else if (blocNiveaux.contains(b)) { if (nouvelle) nouvelle.niv = b.textContent; else etat.niveaux = bascule(etat.niveaux, b.textContent); }
        else return;
        filtre(); peins(); dessine();
      });
    });
  }
  /* Le groupe mis en avant se présente en une phrase sur sa carte ; la suite, comment s'en servir,
     s'ouvre dans une fenêtre, avec le texte que lui donne l'application. */
  function ouvreAideComite(lien) {
    ouvre(lien, (boite) => {
      const fenetreAide = boite.matches('[role="dialog"]') ? boite : boite.querySelector('[role="dialog"]');
      fenetreAide.setAttribute('aria-label', 'Comité de Gironde : comment s’en servir');
      boite.querySelector('h2, span.uppercase').textContent = 'Comment s’en servir';
      boutonsDe(boite, 'Effacer').forEach((b) => b.remove());
      const voir = boutonsDe(boite, 'Voir les séances')[0];
      if (voir) { voir.textContent = 'J’ai compris'; voir.addEventListener('click', ferme); }
      boite.querySelector('.flex.flex-col.gap-3').innerHTML = `<div class="mq-aide"><p>Des séances modèles du <strong>Comité de Gironde de Handball</strong> pour accompagner les entraîneurs qui débutent.</p>${AIDE_COMITE}</div>`;
    });
  }

  // ---------- Présenter : l'écran de l'application, sur une séance ou sur une situation trouvée
  const TRAITS = ['bg-primary/50', 'bg-primary', 'bg-muted-foreground/30']; // un onglet passé, celui où l'on est, un onglet à venir
  /* L'écran d'une séance à l'un de ses rangs. Au rang 0, son aperçu : celui de la séance figée
     qu'elle emprunte, à son thème, à son objectif et à ses repères. Ensuite, ses situations : l'un
     des trois écrans de situation relevés (schéma sur demi-terrain, sur terrain entier, pas de
     schéma), au titre, au type, au schéma, au texte et aux mots-clés de la situation. */
  const ECRANS = window.MQ_ECRANS;
  function ecran(seance, rang) {
    const situation = seance.situations[rang - 1];
    const d = noeud(situation ? ECRANS[!situation.image ? 'sans' : situation.l / situation.h > 1.6 ? 'entier' : 'demi'] : P[seance.source][0]);
    // les onglets : l'aperçu, puis un par situation
    const onglets = d.querySelector('[role="tablist"]');
    while (onglets.children.length > seance.situations.length + 1) onglets.lastElementChild.remove();
    while (onglets.children.length < seance.situations.length + 1) onglets.append(onglets.lastElementChild.cloneNode(true));
    [...onglets.children].forEach((onglet, n) => {
      onglet.setAttribute('aria-label', n ? `Situation ${n}` : 'Aperçu');
      onglet.setAttribute('aria-selected', String(n === rang));
      onglet.firstElementChild.classList.remove(...TRAITS);
      onglet.firstElementChild.classList.add(TRAITS[n < rang ? 0 : n === rang ? 1 : 2]);
    });
    const compteur = d.querySelector('header > span');
    if (situation) {
      compteur.innerHTML = `${deux(rang)}<span class="opacity-50"> / ${deux(seance.situations.length)}</span>`;
      const carte = d.querySelector('[data-testid="carte-situation"]'), [etiquette, h1] = carte.children;
      ecris(etiquette, `Situation ${deux(rang)}`);
      const type = etiquette.querySelector('span');
      if (type && situation.type) type.textContent = `· ${situation.type}`; else type?.remove();
      h1.textContent = situation.titre;
      d.querySelector('img[src="SCHEMA"]')?.setAttribute('src', `schemas/${situation.image}`);
      d.querySelector('.tiptap').innerHTML = habille(situation.html, enTetes);
      const motsCles = [...carte.querySelectorAll('div')].find((e) => e.className.includes('flex-wrap') && e.firstElementChild?.textContent.startsWith('#'));
      if (motsCles) {
        const modele = motsCles.firstElementChild;
        motsCles.replaceChildren(...situation.tags.map((tag) => { const pastille = modele.cloneNode(false); pastille.textContent = `#${tag}`; return pastille; }));
        if (!situation.tags.length) motsCles.remove();
      }
    } else {
      const h1 = d.querySelector('main h1');
      h1.textContent = seance.theme;
      if (h1.nextElementSibling) h1.nextElementSibling.textContent = `« ${seance.objectif} »`;
      compteur.textContent = 'Aperçu';
      const reperes = h1.nextElementSibling?.nextElementSibling, chiffres = d.querySelector('main dl');
      if (reperes) {
        const [phase, equipe] = reperes.children, dessin = document.querySelector(`[data-phase="${seance.phase}"] svg`);
        if (dessin && phase.querySelector('svg')) phase.querySelector('svg').innerHTML = dessin.innerHTML;
        ecris(phase, PHASES[seance.phase]);
        if (equipe) equipe.textContent = `${seance.categories.join(', ')} · ${seance.niveau}`;
      }
      const valeurs = { Date: seance.dateEntiere, Durée: seance.duree, Effectif: seance.effectif, Situations: seance.situations.length };
      chiffres?.querySelectorAll('dt').forEach((dt) => { const valeur = valeurs[dt.textContent.trim()]; if (valeur !== undefined) dt.nextElementSibling.textContent = valeur; });
      // le dispositif de la séance empruntée n'est pas le sien
      while (chiffres?.nextElementSibling && chiffres.nextElementSibling !== chiffres.parentElement.lastElementChild) chiffres.nextElementSibling.remove();
    }
    return d;
  }

  let presentation = null, lecture = null, pas = () => {}; // lecture : le rang, parmi les situations trouvées, de celle qu'on lit
  function quittePresenter() {
    presentation?.remove(); presentation = null; verrouille();
    if (lecture !== null) { lecture = null; dessine(); revient(); }
  }
  function montre(d) {
    d.querySelector('[aria-label="Fermer"]').addEventListener('click', quittePresenter);
    // glisser le doigt de côté fait ce que font les flèches
    let depart = null;
    d.addEventListener('touchstart', (e) => { depart = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
    d.addEventListener('touchend', (e) => {
      if (!depart) return;
      const dx = e.changedTouches[0].clientX - depart.x, dy = e.changedTouches[0].clientY - depart.y;
      depart = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) pas(dx < 0 ? 1 : -1);
    }, { passive: true });
    presentation?.remove();
    presentation = d;
    document.body.append(d);
    document.documentElement.style.overflow = 'hidden';
  }
  /* Une séance, depuis sa carte : son aperçu, puis ses situations. */
  function presente(seance, rang) {
    const d = ecran(seance, rang), dernier = seance.situations.length;
    const va = (n) => { if (n >= 0 && n <= dernier && n !== rang) presente(seance, n); };
    lecture = null; pas = (de) => va(rang + de);
    const precedente = d.querySelector('[aria-label="Précédente"]'), suivante = d.querySelector('[aria-label="Suivante"]');
    precedente.disabled = rang === 0; suivante.disabled = rang === dernier;
    precedente.addEventListener('click', () => va(rang - 1));
    suivante.addEventListener('click', () => va(rang + 1));
    d.querySelectorAll('[role="tab"]').forEach((onglet, n) => onglet.addEventListener('click', () => va(n)));
    boutonsDe(d, 'Commencer la séance').forEach((b) => b.addEventListener('click', () => va(1)));
    montre(d);
  }
  /* Une situation trouvée, lue en grand : les flèches de Présenter, le doigt ou le clavier passent
     à la situation trouvée suivante, d'une page à l'autre ; la barre dit où l'on en est ; le pied
     dit de quelle séance elle vient, l'ouvre, et copie la situation. En fermant, on retrouve la
     liste à l'endroit de la dernière lue. */
  function lis(i) {
    const total = trouveesIci.length;
    if (i < 0 || i >= total) return;
    const { seance, situation } = trouveesIci[i], copiee = etat.copiee === situation.id;
    lecture = i; pas = (de) => lis(i + de);
    etat.choisie = situation.id; etat.page = Math.floor(i / PAR_PAGE[affichageChoisi()]) + 1;
    if (tri && etat.vue !== 'cote') etat.pile = situation.id; // la pile reprendra à la dernière lue
    if (etat.fiche) etat.fiche = situation.id; // la fiche d'à côté aussi
    retiens();
    const d = ecran(seance, rangDe(seance, situation));
    // le titre du modèle n'apprend rien : il n'est pas montré
    if (situation.titreDuModele) d.querySelector('[data-testid="carte-situation"] h1')?.classList.add('sr-only');
    d.querySelector('[role="tablist"]').outerHTML = `<div class="mq-avancee" role="progressbar" aria-label="Situations trouvées" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${i + 1}"><span class="bg-muted-foreground/30"><span class="bg-primary" style="width:${(((i + 1) / total) * 100).toFixed(2)}%"></span></span></div>`;
    d.querySelector('header > span').innerHTML = `${nombreDe(i + 1)}<span class="opacity-50"> / ${nombreDe(total)}</span>`;
    const precedente = d.querySelector('[aria-label="Précédente"]'), suivante = d.querySelector('[aria-label="Suivante"]');
    precedente.setAttribute('aria-label', 'Situation trouvée précédente'); suivante.setAttribute('aria-label', 'Situation trouvée suivante');
    precedente.disabled = i === 0; suivante.disabled = i === total - 1;
    precedente.addEventListener('click', () => lis(i - 1));
    suivante.addEventListener('click', () => lis(i + 1));
    d.querySelector('main').after(noeud(`<footer class="mq-barre border-t border-filet bg-card">
      <p class="mq-barre-seance text-muted-foreground">${svg(SEANCE)}<span class="sr-only">Séance : </span><span class="mq-barre-theme font-serif italic text-foreground">${echappe(seance.theme)}</span><span class="mq-barre-public">${echappe(seance.categories.join(', '))} · ${echappe(seance.niveau)}</span></p>
      <div class="mq-barre-gestes">
        <a class="mq-geste border border-filet-fort text-foreground hover:bg-accent/50" href="${adresse(seance, situation)}">Ouvrir la séance</a>
        <button type="button" class="mq-geste bg-primary text-primary-foreground hover:bg-primary/90" data-copier="${situation.id}" aria-pressed="${copiee}">${copiee ? `${svg(COCHE)}Situation copiée` : `${svg(COPIE)}Copier la situation`}</button>
      </div>
    </footer>`));
    montre(d);
  }

  /* Ce qu'on vient de lire ou de choisir revient sous les yeux s'il est sorti de l'écran. */
  function revient() {
    const defilant = ceQuiDefile();
    if (defilant) centre(defilant);
    if (tri) return;
    const cible = grille.querySelector('.mq-ici, .mq-ligne[aria-pressed="true"]');
    if (!cible) return;
    const r = cible.getBoundingClientRect();
    if (r.top < 150 || r.bottom > innerHeight - 90) cible.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  /* Une ligne de la liste se choisit aussi au clavier : la fiche d'à côté suit, d'une page à l'autre. */
  function choisis(id) {
    etat.choisie = id; dessine();
    const ligne = grille.querySelector('.mq-ligne[aria-pressed="true"]');
    if (ligne) { ligne.focus({ preventScroll: true }); ligne.scrollIntoView({ block: 'nearest' }); }
  }
  function tourne(page) { etat.page = page; dessine(); resultats.scrollIntoView({ block: 'start', behavior: 'instant' }); }

  /* Les gestes de la pile. Passer et garder en favori font partir la carte du côté du geste, puis la
     suivante prend sa place ; revenir ramène la précédente. Le clavier garde la main sur le bouton
     qu'il vient d'actionner. */
  const SANS_ELAN = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let elan = false;
  function avance(de, garde) {
    const total = trouveesIci.length, i = rangDansLaPile(trouveesIci);
    if (garde && i < total && !etat.gardees.includes(trouveesIci[i].situation.id)) etat.gardees = [...etat.gardees, trouveesIci[i].situation.id];
    const j = Math.min(total, Math.max(0, i + de));
    etat.pile = j >= total ? FIN : trouveesIci[j].situation.id;
    if (j < total) etat.choisie = etat.pile;
  }
  const GESTES = {
    passer: () => avance(1, false),
    garder: () => { avance(1, true); vientDeGarder = true; },
    revenir: () => avance(-1, false),
    retirer: () => { const ici = trouveesIci[rangDansLaPile(trouveesIci)]?.situation.id; etat.gardees = etat.gardees.filter((id) => id !== ici); },
    recommencer: () => { etat.pile = null; },
  };
  function geste(nom) {
    if (elan || !GESTES[nom] || !tri || etat.vue !== 'pile') return;
    const carte = tri.querySelector('.mq-pile-carte.mq-ici'), auClavier = tri.contains(document.activeElement);
    const suite = () => {
      elan = false;
      GESTES[nom](); dessine(); vientDeGarder = false;
      if (auClavier) (tri?.querySelector(`[data-pile-geste="${nom}"]:not(:disabled)`) ?? tri?.querySelector('[data-pile-geste="passer"], [data-pile-geste]:not(:disabled)'))?.focus({ preventScroll: true });
    };
    if (!carte || SANS_ELAN || !['passer', 'garder'].includes(nom)) { suite(); return; }
    // passée, la carte sort par la gauche ; gardée, elle rejoint le bouton des favoris
    const ou = getComputedStyle(carte).transform, but = nom === 'garder' ? tri.querySelector('[data-de-cote]') : null;
    let vers = `translateX(-115%) rotate(${carte.offsetWidth > 600 ? -5 : -10}deg)`;
    if (but) {
      const c = carte.parentElement.getBoundingClientRect(), r = but.getBoundingClientRect();
      vers = `translate(${Math.round(r.left + r.width / 2 - c.left - c.width / 2)}px, ${Math.round(r.top + r.height / 2 - c.top - c.height / 2)}px) scale(.06)`;
      tri.style.overflow = 'visible'; // la carte sort du cadre des situations pour atteindre son bouton
    } else if (nom === 'garder') vers = `translateX(115%) rotate(${carte.offsetWidth > 600 ? 5 : 10}deg)`;
    elan = true;
    carte.animate([{ transform: ou === 'none' ? 'translateX(0)' : ou }, { transform: vers, opacity: 0.25 }], { duration: but ? 300 : 190, easing: 'ease-in', fill: 'forwards' }).onfinish = suite;
  }
  /* Tirer la carte de côté : elle suit le doigt ou la souris, dit ce qu'elle va faire, et part si on
     la lâche assez loin ; sinon elle revient. Le bouton du côté où elle va s'éclaire, et vers la
     droite celui des favoris. Le doigt qui monte ou descend fait défiler le
     texte de la carte. */
  let prise = null;
  const place = (carte, dx) => {
    carte.style.transform = dx ? `translateX(${dx}px) rotate(${((dx / carte.offsetWidth) * 12).toFixed(2)}deg)` : ''; // une grande carte penche moins
    carte.style.setProperty('--garde', Math.min(1, Math.max(0, dx / 90)).toFixed(2));
    carte.style.setProperty('--passe', Math.min(1, Math.max(0, -dx / 90)).toFixed(2));
    racine.classList.toggle('mq-depose', dx > 45);
    racine.classList.toggle('mq-ecarte', dx < -45);
  };
  document.addEventListener('pointerdown', (e) => {
    const carte = e.target.closest?.('.mq-pile-carte.mq-ici');
    if (!carte || elan || e.target.closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    prise = { carte, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, tiree: false };
  });
  document.addEventListener('pointermove', (e) => {
    if (!prise || e.pointerId !== prise.id) return;
    const dx = e.clientX - prise.x, dy = e.clientY - prise.y;
    if (!prise.tiree) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      prise.tiree = true; prise.carte.setPointerCapture(prise.id); prise.carte.classList.add('mq-tiree');
    }
    prise.dx = dx; place(prise.carte, dx);
  });
  const lache = (e) => {
    if (!prise || e.pointerId !== prise.id) return;
    const { carte, dx, tiree } = prise;
    prise = null;
    if (!tiree) return;
    carte.classList.remove('mq-tiree');
    racine.classList.remove('mq-depose', 'mq-ecarte');
    if (e.type === 'pointerup' && Math.abs(dx) > Math.min(130, carte.offsetWidth * 0.28)) geste(dx > 0 ? 'garder' : 'passer');
    else place(carte, 0);
  };
  document.addEventListener('pointerup', lache);
  document.addEventListener('pointercancel', lache);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (menu) { const { puce } = menu; fermeMenu(); puce.focus({ preventScroll: true }); }
      else if (fenetre) ferme();
      else if (presentation) quittePresenter();
      else if (document.activeElement === champ && (champ.value || racine.classList.contains('mq-cherche'))) { efface.click(); champ.blur(); }
      else if (racine.classList.contains('mq-question-ouverte')) { etat.demandePhase = false; etat.toutesPhases = true; dessine(); ETAPES.phase?.focus({ preventScroll: true }); }
      else if (etat.fiche && tri) fermeLaFiche();
      else if (tri?.querySelector('[data-tri-ferme]')) quitteLaVue();
    }
    else if (menu && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      // un menu se parcourt aux flèches
      e.preventDefault();
      const choix = [...menu.boite.querySelectorAll('button:not(:disabled)')], i = choix.indexOf(document.activeElement);
      choix[(i + (e.key === 'ArrowDown' ? 1 : choix.length - 1)) % choix.length]?.focus();
    }
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && presentation) pas(e.key === 'ArrowLeft' ? -1 : 1);
    else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !presentation && e.target.closest?.('.mq-ligne[data-choisir]')) {
      const i = trouveesIci.findIndex((t) => t.situation.id === e.target.dataset.choisir) + (e.key === 'ArrowUp' ? -1 : 1);
      if (i < 0 || i >= trouveesIci.length) return;
      e.preventDefault();
      etat.page = Math.floor(i / PAR_PAGE.liste) + 1; choisis(trouveesIci[i].situation.id);
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && etat.fiche && tri && !fenetre && !menu && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest?.('input, textarea, select, [contenteditable]')) {
      // la fiche d'à côté passe à la précédente ou à la suivante aux flèches
      e.preventDefault(); vaALaFiche(e.key === 'ArrowLeft' ? -1 : 1);
    } else if (tri && etat.vue === 'pile' && !presentation && !fenetre && !menu && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest?.('input, textarea, select, [contenteditable]')) {
      // la pile se trie aussi au clavier : à gauche on passe, à droite on garde en favori, Retour arrière revient
      const nom = { ArrowLeft: 'passer', ArrowRight: 'garder', Backspace: 'revenir' }[e.key];
      if (nom) { e.preventDefault(); geste(nom); }
    }
  });

  /* La fiche d'à côté : passer à la situation précédente ou suivante, la grille suit ; la refermer
     rend la main à sa case. */
  function vaALaFiche(de) {
    const i = trouveesIci.findIndex((t) => t.situation.id === etat.fiche) + de;
    if (!etat.fiche || i < 0 || i >= trouveesIci.length) return;
    etat.fiche = trouveesIci[i].situation.id; etat.choisie = etat.fiche; ouGrille = 'choisie';
    dessine();
  }
  function fermeLaFiche() {
    const id = etat.fiche;
    etat.fiche = null; dessine();
    tri?.querySelector(`.mq-grille [data-ouvrir="${id}"]`)?.focus({ preventScroll: true });
  }
  /* Au téléphone, refermer « une par une » ramène d'où l'on venait, la grille ou les favoris, sur la
     dernière situation vue. */
  function quitteLaVue() { etat.vue = avantPile; ouGrille = 'choisie'; dessine(); }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (fenetre && !fenetre.elements.some((f) => f.contains(e.target)) && b !== fenetre.puce) ferme();
    if (menu && !menu.boite.contains(e.target) && b !== menu.puce) fermeMenu();
    if (!b) return;
    if (b.dataset.lire) lis(trouveesIci.findIndex((t) => t.situation.id === b.dataset.lire));
    else if (b.dataset.page) { if (b.getAttribute('aria-disabled') !== 'true') tourne(Number(b.dataset.page)); }
    else if (b.dataset.choisir) choisis(b.dataset.choisir);
    else if (b.dataset.copier) {
      // depuis une fiche, la fiche le montre aussitôt ; depuis Présenter, la liste le montrera au retour
      etat.copiee = b.dataset.copier;
      if (!presentation) dessine();
      else { retiens(); b.setAttribute('aria-pressed', 'true'); b.innerHTML = `${svg(COCHE)}Situation copiée`; }
      message('<b>Situation copiée</b>Elle se colle dans une de vos séances.');
    } else if (b === puceCategories) { fermeMenu(); if (fenetre) ferme(); else ouvreCategories(); }
    else if (b === puceEquipes) { fermeMenu(); if (fenetre) ferme(); else ouvreEquipes(); }
    else if ('aideComite' in b.dataset) { fermeMenu(); if (fenetre) ferme(); else ouvreAideComite(b); }
    else if ('source' in b.dataset) { etat.source = b.dataset.source && etat.source !== b.dataset.source ? b.dataset.source : null; fermeMenu(); filtre(); dessine(); }
    // au téléphone, l'étape de la phase ouvre et referme la question
    else if (b === ETAPES.phase) { fermeMenu(); ferme(); etat.demandePhase = !racine.classList.contains('mq-question-ouverte'); if (!etat.demandePhase) etat.toutesPhases = true; dessine(); }
    else if ('toutesPhases' in b.dataset) glisse(() => { etat.phase = null; etat.toutesPhases = true; etat.demandePhase = false; filtre(); dessine(); });
    else if (b.dataset.menu) ouvreMenu(b);
    else if (b.dataset.choix) {
      // un choix de menu : le menu se referme, sa puce dit le choix et garde la main
      const { puce } = menu, lequel = b.dataset.choix;
      etat[lequel] = b.dataset.valeur || null;
      filtre(); fermeMenu(); dessine();
      (puce.isConnected ? puce : tri?.querySelector(`[data-menu="${lequel}"]`))?.focus({ preventScroll: true });
    } else if (b.dataset.mode) {
      etat.situations = b.dataset.mode === 'situations'; etat.fiche = null; etat.demandePhase = false;
      fermeMenu(); ferme(); scrollTo({ top: 0, behavior: 'instant' }); dessine();
    }
    else if (b.dataset.voletPas) vaALaFiche(Number(b.dataset.voletPas));
    else if ('voletFerme' in b.dataset) fermeLaFiche();
    else if (b.dataset.pileGeste) geste(b.dataset.pileGeste);
    // les favoris s'ouvrent et se referment du même bouton
    else if ('deCote' in b.dataset) { etat.vue = etat.vue === 'cote' ? 'grille' : 'cote'; etat.fiche = null; ouGrille = 'haut'; dessine(); }
    else if ('triFerme' in b.dataset) quitteLaVue();
    else if (b.dataset.ouvrir && LARGE) {
      // une case de la grille, ou un aperçu du rayon : la situation s'ouvre à côté ; sa case, touchée de nouveau, la referme
      if (etat.fiche === b.dataset.ouvrir) { fermeLaFiche(); return; }
      etat.fiche = b.dataset.ouvrir; etat.choisie = b.dataset.ouvrir;
      if (!b.closest('.mq-rayon')) ouGrille = 'choisie';
      dessine();
    } else if (b.dataset.ouvrir) {
      // au téléphone, la situation s'ouvre sur tout l'écran, une par une
      avantPile = etat.vue === 'cote' ? 'cote' : 'grille';
      etat.pile = b.dataset.ouvrir; etat.choisie = b.dataset.ouvrir; etat.vue = 'pile'; dessine();
      tri?.querySelector('[data-pile-geste="passer"]')?.focus({ preventScroll: true });
    } else if (b.dataset.garder) {
      // le cœur d'une case ou de la fiche : la grille reste où elle est, le bouton des favoris compte
      const id = b.dataset.garder, gardee = !etat.gardees.includes(id);
      etat.gardees = gardee ? [...etat.gardees, id] : etat.gardees.filter((autre) => autre !== id);
      vientDeGarder = gardee; dessine(); vientDeGarder = false;
    }
    else if (b.dataset.retirer) { etat.gardees = etat.gardees.filter((id) => id !== b.dataset.retirer); dessine(); }
    else if (b.dataset.phase) {
      // une tuile touchée de nouveau rend toutes les phases ; une fois dans la barre, les tuiles y restent
      glisse(() => {
        etat.phase = etat.phase === b.dataset.phase ? null : b.dataset.phase;
        etat.demandePhase = false; etat.toutesPhases = true;
        filtre(); dessine();
        // la tuile choisie retrouve la main là où elle se range
        if (b.offsetParent) b.focus({ preventScroll: true });
      });
    }
    else if ('type' in b.dataset) { etat.type = b.dataset.type || null; etat.situations = Boolean(etat.type); filtre(); dessine(); }
    else if ('toutEffacer' in b.dataset) {
      // les filtres d'abord ; s'il n'y en a pas, ce sont les équipes cochées qui ne trouvent rien
      const filtres = etat.phase || etat.mots || etat.source || etat.dispositif || etat.categories.length + etat.niveaux.length > 0 || (tri && etat.type);
      etat = { ...depart(), equipes: etat.equipes, cochees: filtres ? etat.cochees : [], toutesPhases: etat.toutesPhases, situations: etat.situations, type: tri ? null : etat.type, copiee: etat.copiee, affichage: etat.affichage, gardees: etat.gardees, vue: etat.vue === 'cote' ? VUE_DE_BASE : etat.vue };
      autreDemandee = false;
      montrees = 0; ouGrille = 'haut'; dessine();
    }
    else if (b.textContent.trim().startsWith('Présenter') && b.closest('[data-mq-seance]')) presente(PAR_CLE.get(b.closest('[data-mq-seance]').dataset.mqSeance), 0);
  });

  dessine();
})();
