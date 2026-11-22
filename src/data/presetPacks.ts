import { RoastIntensity, ThemePack, TierCard, TierDefinition, TierId, TierJudgment } from '../types/tierlist';

export const TIER_DEFINITIONS: TierDefinition[] = [
  {
    id: 'S',
    label: 'S',
    shortLabel: 'S',
    subtitle: 'LÉGENDAIRE / GOAT',
    neonHex: '#ff2a5f',
    bgClass: 'bg-rose-500/10 dark:bg-[#ff2a5f]/10',
    borderClass: 'border-rose-500/50 dark:border-[#ff2a5f]/60',
    textClass: 'text-rose-600 dark:text-[#ff2a5f]',
    badgeBg: 'bg-[#ff2a5f] text-white shadow-[0_0_18px_rgba(255,42,95,0.45)]',
    numericValue: 5,
  },
  {
    id: 'A',
    label: 'A',
    shortLabel: 'A',
    subtitle: 'LOURD / VALIDÉ',
    neonHex: '#ff7a18',
    bgClass: 'bg-orange-500/10 dark:bg-[#ff7a18]/10',
    borderClass: 'border-orange-500/50 dark:border-[#ff7a18]/60',
    textClass: 'text-orange-600 dark:text-[#ff7a18]',
    badgeBg: 'bg-[#ff7a18] text-slate-950 shadow-[0_0_16px_rgba(255,122,24,0.4)]',
    numericValue: 4,
  },
  {
    id: 'B',
    label: 'B',
    shortLabel: 'B',
    subtitle: 'SOLIDE / PROPRE',
    neonHex: '#ffd000',
    bgClass: 'bg-amber-400/10 dark:bg-[#ffd000]/10',
    borderClass: 'border-amber-500/50 dark:border-[#ffd000]/60',
    textClass: 'text-amber-600 dark:text-[#ffd000]',
    badgeBg: 'bg-[#ffd000] text-slate-950 shadow-[0_0_16px_rgba(255,208,0,0.35)]',
    numericValue: 3,
  },
  {
    id: 'C',
    label: 'C',
    shortLabel: 'C',
    subtitle: 'MOYEN / SURCOTÉ',
    neonHex: '#00e676',
    bgClass: 'bg-emerald-500/10 dark:bg-[#00e676]/10',
    borderClass: 'border-emerald-500/50 dark:border-[#00e676]/60',
    textClass: 'text-emerald-600 dark:text-[#00e676]',
    badgeBg: 'bg-[#00e676] text-slate-950 shadow-[0_0_16px_rgba(0,230,118,0.35)]',
    numericValue: 2,
  },
  {
    id: 'D',
    label: 'D',
    shortLabel: 'D',
    subtitle: 'FAIBLE / OUBLIABLE',
    neonHex: '#00b4d8',
    bgClass: 'bg-cyan-500/10 dark:bg-[#00b4d8]/10',
    borderClass: 'border-cyan-500/50 dark:border-[#00b4d8]/60',
    textClass: 'text-cyan-600 dark:text-[#00b4d8]',
    badgeBg: 'bg-[#00b4d8] text-slate-950 shadow-[0_0_16px_rgba(0,180,216,0.35)]',
    numericValue: 1,
  },
  {
    id: 'Trash',
    label: 'Poubelle',
    shortLabel: '🗑️',
    subtitle: 'INTERDIT / CRIMINEL',
    neonHex: '#64748b',
    bgClass: 'bg-slate-500/10 dark:bg-slate-800/45',
    borderClass: 'border-slate-400/60 dark:border-slate-600/80',
    textClass: 'text-slate-600 dark:text-slate-300',
    badgeBg: 'bg-slate-700 text-slate-100 shadow-[0_0_14px_rgba(100,116,139,0.35)]',
    numericValue: 0,
  },
];

export const PRESET_PACKS: ThemePack[] = [
  {
    id: 'rappeurs-fr',
    title: 'Rappeurs FR',
    emoji: '🎤',
    category: 'Musique & Pop Culture',
    cards: [
      {
        id: 'rap-1',
        title: 'Jul',
        emoji: '🛸',
        color: '#172554',
        roastS: 'Le J c’est le S ! Marseille valide à 2000%, fais le signe avec les mains.',
        roastTrash: 'Mettre l’OVNI à la poubelle ? Attention, un T-Max vient de démarrer devant chez toi.',
      },
      {
        id: 'rap-2',
        title: 'PNL',
        emoji: '☁️',
        color: '#1e1b4b',
        roastS: 'QLF jusqu’au bout. Tu regardes encore le clip de Au DD en pleurant sur ton balcon.',
        roastTrash: 'PNL en Poubelle ? Tu détestes les nuages, la Tour Eiffel et la poésie sous autotune.',
      },
      {
        id: 'rap-3',
        title: 'Ninho',
        emoji: '🏆',
        color: '#2e1d0f',
        roastS: 'Jefe en S-Tier : choix ultra-solide mais zéro prise de risque, t’es le disque de diamant du consensus.',
        roastTrash: 'NI en Poubelle ?! Même ton algorithme Spotify vient de se désabonner de toi.',
      },
      {
        id: 'rap-4',
        title: 'Booba',
        emoji: '🏴‍☠️',
        color: '#1e293b',
        roastS: 'La Piraterie n’est jamais finie. Le Duc trône au sommet, personne ne bouge.',
        roastTrash: 'B2O en Poubelle ? Prépare-toi à finir en story Instagram du Duc demain matin à 7h.',
      },
      {
        id: 'rap-5',
        title: 'Nekfeu',
        emoji: '🔥',
        color: '#31102f',
        roastS: 'Feu et Cyborg en S : tu connais encore par cœur des couplets de 2015, respect éternel.',
        roastTrash: 'Nekfeu à la benne ? Tous les étudiants en lettres modernes viennent de s’évanouir.',
      },
      {
        id: 'rap-6',
        title: 'Damso',
        emoji: '🖖',
        color: '#27173a',
        roastS: 'Ipséité en S-Tier. Tu écoutes ta musique dans le noir en fixant le plafond.',
        roastTrash: 'Dems en Poubelle ? Même Bruxelles demande des explications immédiates.',
      },
      {
        id: 'rap-7',
        title: 'SCH',
        emoji: '🍷',
        color: '#3f1d24',
        roastS: 'Le S en S ! Mathématiquement irréfutable, Götze.',
        roastTrash: 'Jeter le S à la poubelle, scélérat ? C’est un crime contre le cinéma d’Aubagne.',
      },
      {
        id: 'rap-8',
        title: 'Orelsan',
        emoji: '🛋️',
        color: '#112233',
        roastS: 'Basique. Simple. Tu as grandi à Caen ou tu as 32 ans et un plaid sur les genoux.',
        roastTrash: 'Orelsan en Poubelle : au fond je crois que la Terre est ronde, mais tes goûts sont plats.',
      },
      {
        id: 'rap-9',
        title: 'Freeze Corleone',
        emoji: '🥷',
        color: '#142e24',
        roastS: 'Ekip en S-Tier ! Ça arrive fort comme un pressing haut en finale.',
        roastTrash: 'Freeze en Poubelle ? Tu n’as clairement pas les réf’ cachées dans les 47 punchlines.',
      },
      {
        id: 'rap-10',
        title: 'Hamza',
        emoji: '🤠',
        color: '#3b0764',
        roastS: 'Saucegod en S : le groove est impeccable, la vibe est certifiée.',
        roastTrash: 'Jeter le Saucegod ? Ton plat de pâtes doit être sacrément sec.',
      },
      {
        id: 'rap-11',
        title: 'Gazo',
        emoji: '🐝',
        color: '#1e293b',
        roastS: 'La Mala est gangx ! Grosse voix grave validée tout là-haut.',
        roastTrash: 'Gazo en Poubelle ? Brrr, la drill française vient de perdre un soldat.',
      },
      {
        id: 'rap-12',
        title: 'Tiakola',
        emoji: '🎶',
        color: '#172554',
        roastS: 'La Mélo est en S-Tier ! Impossible de ne pas chanter ses refrains.',
        roastTrash: 'Tiako à la poubelle ? T’es allergique aux refrains qui restent dans la tête ?',
      },
      {
        id: 'rap-13',
        title: 'Laylow',
        emoji: '🖥️',
        color: '#142e24',
        roastS: 'Trinity en S-Tier : bienvenue dans la Matrice, Monsieur Anderson.',
        roastTrash: 'Laylow en Poubelle ? Erreur système 404 dans ton oreille interne.',
      },
      {
        id: 'rap-14',
        title: 'Kaaris',
        emoji: '🦍',
        color: '#3f1d24',
        roastS: 'Or Noir en S-Tier : 2-7-0 toujours plus haut, la trap FR te salue.',
        roastTrash: 'Riskaa en Poubelle ? Tu viens d’éteindre la lumière à Sevran.',
      },
    ],
  },
  {
    id: 'fast-foods',
    title: 'Fast-foods',
    emoji: '🍔',
    category: 'Food & Street',
    cards: [
      {
        id: 'ff-1',
        title: 'Kebab du coin',
        emoji: '🥙',
        color: '#3f1d24',
        roastS: 'Salade-tomate-oignon Chef ! Le pilier de la République trône légitimement en S.',
        roastTrash: 'Le Kebab du Chef en Poubelle ?! Tu viens d’être banni de tous les comptoirs de France.',
      },
      {
        id: 'ff-2',
        title: "McDonald's",
        emoji: '🍟',
        color: '#2e1d0f',
        roastS: 'McDo en S-Tier ? Tu payes 16€ pour avoir encore faim 20 minutes plus tard, champion.',
        roastTrash: 'McDo à la poubelle : rébellion anti-Big Mac validée, même si on sait que t’y retournes à 2h du mat.',
      },
      {
        id: 'ff-3',
        title: 'Burger King',
        emoji: '👑',
        color: '#172554',
        roastS: 'Le Whopper couronné en S ! Le goût de la flamme l’emporte haut la main.',
        roastTrash: 'BK en Poubelle ? Tu préfères les steaks bouillis au micro-ondes ?',
      },
      {
        id: 'ff-4',
        title: 'KFC',
        emoji: '🍗',
        color: '#31102f',
        roastS: 'Les tenders du mardi en S-Tier : le Colonel Sanders verse une larme de bonheur.',
        roastTrash: 'KFC à la benne ? Le poulet frit ne te pardonnera jamais cette trahison.',
      },
      {
        id: 'ff-5',
        title: "O'Tacos",
        emoji: '🌯',
        color: '#1e1b4b',
        roastS: 'O’Tacos Gigatacos en S : ton cardiologue vient de bloquer ton numéro.',
        roastTrash: 'O’Tacos en Poubelle : la sauce fromagère industrielle pleure en silence.',
      },
      {
        id: 'ff-6',
        title: 'Five Guys',
        emoji: '🥜',
        color: '#3f1d24',
        roastS: 'Five Guys en S : le burger est incroyable, mais t’as dû hypothéquer ton scooter pour payer le menu.',
        roastTrash: 'Five Guys en Poubelle : c’est ton banquier qui a pris le contrôle de la souris.',
      },
      {
        id: 'ff-7',
        title: 'Subway',
        emoji: '🥖',
        color: '#142e24',
        roastS: 'Subway en S-Tier ? Tu aimes qu’on te pose 42 questions avant de manger un sandwich tiède.',
        roastTrash: 'Subway en Poubelle : fini le stress du choix de pain sous la pression du serveur.',
      },
      {
        id: 'ff-8',
        title: 'Popeyes',
        emoji: '🌶️',
        color: '#2e1d0f',
        roastS: 'Le croustillant Louisiane en S-Tier ! Un vrai esthète de la panure cajun.',
        roastTrash: 'Popeyes en Poubelle ? Tes papilles ont refusé le voyage à La Nouvelle-Orléans.',
      },
      {
        id: 'ff-9',
        title: 'Quick',
        emoji: '🧀',
        color: '#31102f',
        roastS: 'Le Giant en S-Tier ! La sauce Giant coule officiellement dans tes veines.',
        roastTrash: 'Quick en Poubelle ?! Sacrilège contre la sauce Giant, la Belgique mobilise ses troupes.',
      },
      {
        id: 'ff-10',
        title: "Domino's Pizza",
        emoji: '🍕',
        color: '#172554',
        roastS: 'Mardi Fou en S-Tier : l’allié officiel des soirées gaming sans vaisselle.',
        roastTrash: 'Domino’s à la poubelle : l’Italie tout entière t’applaudit debout.',
      },
      {
        id: 'ff-11',
        title: 'Pitaya',
        emoji: '🍜',
        color: '#27173a',
        roastS: 'Pad Thaï au wok en S-Tier : grosse portion, grosse flamme, validé.',
        roastTrash: 'Pitaya en Poubelle : trop de coriandre ou traumatisme de la file d’attente ?',
      },
      {
        id: 'ff-12',
        title: 'Chipotle',
        emoji: '🥑',
        color: '#142e24',
        roastS: 'Supplément guacamole en S-Tier : tu vis la grande vie californienne.',
        roastTrash: 'Chipotle en Poubelle : le burrito de 800g était trop lourd à porter ?',
      },
      {
        id: 'ff-13',
        title: 'Pokawa',
        emoji: '🥗',
        color: '#112233',
        roastS: 'Poké bowl mangue-saumon en S : t’es en plein rééquilibrage alimentaire ou influenceur LinkedIn.',
        roastTrash: 'Pokawa en Poubelle : ici on veut du gras et du fromage fondu, pas des graines de chia !',
      },
      {
        id: 'ff-14',
        title: 'Pizza Hut',
        emoji: '🧀',
        color: '#3b0764',
        roastS: 'La pâte Cheesy Crust en S-Tier : le fromage dans la croûte reste une invention du futur.',
        roastTrash: 'Pizza Hut en Poubelle : l’éponge d’huile sous la pâte a eu raison de toi.',
      },
    ],
  },
  {
    id: 'matieres-scolaires',
    title: 'Matières scolaires',
    emoji: '🎒',
    category: 'École & Souvenirs',
    cards: [
      {
        id: 'mat-1',
        title: "Heure de perm'",
        emoji: '🃏',
        color: '#1e1b4b',
        roastS: 'L’heure de perm en S-Tier : batailles de Uno et sieste sur le sac à dos, l’âge d’or.',
        roastTrash: 'La perm en Poubelle ?! T’aimais vraiment rester enfermé sous la surveillance du pion tyrannique ?',
      },
      {
        id: 'mat-2',
        title: 'Maths',
        emoji: '📐',
        color: '#172554',
        roastS: 'Les Maths en S-Tier : Pythagore et Thalès sont tes meilleurs amis, futur ingénieur.',
        roastTrash: 'Les Maths à la poubelle : traumatisme officiel des équations du second degré à 8h du matin.',
      },
      {
        id: 'mat-3',
        title: 'EPS / Sport',
        emoji: '🏃',
        color: '#142e24',
        roastS: 'EPS en S-Tier : sauf quand c’était 3x500m sous la pluie en novembre, avoue.',
        roastTrash: 'Le sport en Poubelle : on a retrouvé celui qui oubliait ses baskets tous les jeudis.',
      },
      {
        id: 'mat-4',
        title: 'Histoire-Géo',
        emoji: '🗺️',
        color: '#2e1d0f',
        roastS: 'Histoire-Géo en S : coloriage des flux maritimes au crayon feutre, quel plaisir.',
        roastTrash: 'Histoire-Géo en Poubelle : les dates de traités et les croquis de l’espace productif t’ont brisé.',
      },
      {
        id: 'mat-5',
        title: 'Philosophie',
        emoji: '🤔',
        color: '#27173a',
        roastS: 'La Philo en S-Tier : 4 heures à disserter sur "Suis-je ce que j’ai conscience d’être ?", quel penseur.',
        roastTrash: 'La Philo en Poubelle : Descartes est en PLS, tu préfères le concret.',
      },
      {
        id: 'mat-6',
        title: 'Anglais',
        emoji: '🇬🇧',
        color: '#31102f',
        roastS: 'Where is Bryan? En S-Tier évidemment, merci Netflix en VOSTFR.',
        roastTrash: 'L’Anglais à la poubelle : la liste des verbes irréguliers a fait une nouvelle victime.',
      },
      {
        id: 'mat-7',
        title: 'Musique (Flûte)',
        emoji: '🪈',
        color: '#3b0764',
        roastS: 'La flûte à bec en S-Tier ?! Tes voisins de classe ont encore des acouphènes.',
        roastTrash: 'La flûte à bec en Poubelle : décision d’utilité publique pour les tympans de toute la France.',
      },
      {
        id: 'mat-8',
        title: 'Physique-Chimie',
        emoji: '🧪',
        color: '#112233',
        roastS: 'La blouse blanche et le bec Bunsen en S-Tier : Walter White valide.',
        roastTrash: 'Physique-Chimie en Poubelle : les tableaux d’avancement en moles ont eu ta peau.',
      },
      {
        id: 'mat-9',
        title: 'SVT',
        emoji: '🌿',
        color: '#142e24',
        roastS: 'SVT en S-Tier : les schémas de volcans et la génétique, valeur sûre.',
        roastTrash: 'SVT à la poubelle : tu n’as jamais digéré la dissection de la pelote de réjection.',
      },
      {
        id: 'mat-10',
        title: 'Arts Plastiques',
        emoji: '🎨',
        color: '#3f1d24',
        roastS: 'Arts Plastiques en S : coller deux bouchons sur du carton et avoir 18/20 en disant que c’est l’infini.',
        roastTrash: 'Arts Plastiques en Poubelle : acheter des tubes de gouache qui explosent au fond du sac, plus jamais.',
      },
      {
        id: 'mat-11',
        title: 'Français',
        emoji: '📚',
        color: '#1e293b',
        roastS: 'Le Français en S-Tier : Molière et les figures de style te remercient.',
        roastTrash: 'Le Français en Poubelle : le subjonctif imparfait et les commentaires composés passent par la fenêtre.',
      },
      {
        id: 'mat-12',
        title: 'Technologie',
        emoji: '🪛',
        color: '#172554',
        roastS: 'La Techno en S : souder un porte-clés lumineux et jouer en cachette sur les PC du collège !',
        roastTrash: 'La Techno en Poubelle : SolidWorks sur Windows XP a dû planter une fois de trop.',
      },
      {
        id: 'mat-13',
        title: 'Espagnol',
        emoji: '🇪🇸',
        color: '#3f1d24',
        roastS: '¡Hola qué tal! L’Espagnol en S-Tier, la matière solaire par excellence.',
        roastTrash: 'L’Espagnol en Poubelle : rouler les R à 9h du matin, c’était au-dessus de tes forces.',
      },
      {
        id: 'mat-14',
        title: 'SES',
        emoji: '📈',
        color: '#112233',
        roastS: 'La SES en S-Tier : la filière ES / générale applaudit ce sens aigu de la sociologie.',
        roastTrash: 'La SES en Poubelle : l’offre, la demande et le PIB viennent de chuter brutalement.',
      },
    ],
  },
  {
    id: 'jeux-video-cultes',
    title: 'Jeux vidéo cultes',
    emoji: '🎮',
    category: 'Gaming & Esport',
    cards: [
      {
        id: 'jv-1',
        title: 'Minecraft',
        emoji: '⛏️',
        color: '#142e24',
        roastS: 'Minecraft en S-Tier : le chef-d’œuvre cubique intemporel. Impossible de contester.',
        roastTrash: 'Minecraft en Poubelle ?! Un Creeper vient d’apparaître derrière ton fauteuil, tsssss...',
      },
      {
        id: 'jv-2',
        title: 'GTA V',
        emoji: '🚓',
        color: '#1e1b4b',
        roastS: 'Los Santos en S-Tier : 13 ans de règne sans partage, cinq étoiles de recherche.',
        roastTrash: 'GTA V à la poubelle : Trevor Philips est actuellement en route vers ta position.',
      },
      {
        id: 'jv-3',
        title: 'Zelda: BOTW',
        emoji: '🗡️',
        color: '#112233',
        roastS: 'Breath of the Wild en S : la liberté pure d’Hyrule au sommet du panthéon.',
        roastTrash: 'Zelda BOTW en Poubelle ? Tes armes se sont cassées une fois de trop sous la pluie ?',
      },
      {
        id: 'jv-4',
        title: 'Elden Ring',
        emoji: '💍',
        color: '#2e1d0f',
        roastS: 'Elden Ring en S-Tier : tu es un Sans-Éclat d’élite qui a vaincu Malenia sans invocation.',
        roastTrash: 'Elden Ring en Poubelle : avoue, la Sentinelle de l’Arbre t’a roulé dessus dès la sortie du tuto.',
      },
      {
        id: 'jv-5',
        title: 'League of Legends',
        emoji: '⚔️',
        color: '#172554',
        roastS: 'LoL en S-Tier : syndrome de Stockholm niveau Challenger, prends une douche quand même.',
        roastTrash: 'LoL en Poubelle : la décision la plus saine pour ta santé mentale depuis 2012.',
      },
      {
        id: 'jv-6',
        title: 'FIFA / EA FC',
        emoji: '⚽',
        color: '#142e24',
        roastS: 'EA FC en S-Tier : tu rachètes exactement le même jeu 80€ tous les ans avec le sourire !',
        roastTrash: 'FIFA en Poubelle : combien de manettes ont fini encastrées dans le mur à la 90e+4 ?',
      },
      {
        id: 'jv-7',
        title: 'Mario Kart 8',
        emoji: '🍌',
        color: '#3f1d24',
        roastS: 'Mario Kart 8 en S : le roi absolu des soirées canapé et des carapaces bleues.',
        roastTrash: 'Mario Kart en Poubelle : tu t’es pris une carapace bleue à 2 mètres de la ligne d’arrivée.',
      },
      {
        id: 'jv-8',
        title: 'The Witcher 3',
        emoji: '🐺',
        color: '#27173a',
        roastS: 'Geralt de Riv en S-Tier : une petite partie de Gwynt pour fêter ce goût royal ?',
        roastTrash: 'The Witcher 3 en Poubelle : même Ablette sur son toit est choquée par ce blasphème.',
      },
      {
        id: 'jv-9',
        title: 'Fortnite',
        emoji: '🚌',
        color: '#31102f',
        roastS: 'Top 1 Battle Royale en S-Tier : tu construis un hôtel 5 étoiles dès qu’on te tire dessus.',
        roastTrash: 'Fortnite en Poubelle : le bus de combat est reparti sans toi.',
      },
      {
        id: 'jv-10',
        title: 'Red Dead 2',
        emoji: '🤠',
        color: '#3f1d24',
        roastS: 'Arthur Morgan en S-Tier : le plus grand western de l’histoire, chapeau bas cow-boy.',
        roastTrash: 'RDR2 en Poubelle ?! Tu n’as pas dépassé le chapitre dans la neige, quelle impatience.',
      },
      {
        id: 'jv-11',
        title: 'Skyrim',
        emoji: '🐉',
        color: '#1e293b',
        roastS: 'FUS RO DAH en S-Tier ! Tu joues encore archer furtif après 800 heures.',
        roastTrash: 'Skyrim en Poubelle : tu as pris une flèche dans le genou.',
      },
      {
        id: 'jv-12',
        title: 'Pokémon Émeraude',
        emoji: '🐉',
        color: '#142e24',
        roastS: 'Hoenn et Rayquaza en S-Tier : l’âge d’or de la Game Boy Advance, nostalgie 20/20.',
        roastTrash: 'Pokémon Émeraude en Poubelle ? Trop d’eau sur la carte d’Hoenn selon IGN (7.8/10) ?',
      },
      {
        id: 'jv-13',
        title: 'Call of Duty BO2',
        emoji: '🎯',
        color: '#2e1d0f',
        roastS: 'Black Ops 2 en S-Tier : Nuketown 2025 au sniper, les vrais savent.',
        roastTrash: 'BO2 en Poubelle : tu te faisais spawn-kill sur Hijacked, avoue tout.',
      },
      {
        id: 'jv-14',
        title: 'Cyberpunk 2077',
        emoji: '🦾',
        color: '#3b0764',
        roastS: 'Night City en S-Tier : la plus belle rédemption du jeu vidéo moderne, Samurai.',
        roastTrash: 'Cyberpunk en Poubelle : tu es resté bloqué sur la version PS4 de décembre 2020.',
      },
    ],
  },
];

// Curated templates for popular custom prompt topics in Demo/Fallback mode
const DEMO_CUSTOM_TEMPLATES: Record<string, { title: string; emoji: string; items: Array<{ t: string; e: string }> }> = {
  snack: {
    title: 'Les Snacks de Distributeur',
    emoji: '🍫',
    items: [
      { t: 'Kinder Bueno', e: '🍫' },
      { t: 'Chips Lays Nature', e: '🥔' },
      { t: 'M&M’s Cacahuète', e: '🟡' },
      { t: 'Twix', e: ' caramel' },
      { t: 'Madeleine Bijou', e: '🧁' },
      { t: 'Lion', e: '🦁' },
      { t: 'Sandwich Triangle', e: '🥪' },
      { t: 'Bounty (Coco)', e: '🥥' },
      { t: 'KitKat', e: '🍫' },
      { t: 'Haribo Dragibus', e: '🍬' },
      { t: 'Snickers', e: '🥜' },
      { t: 'Galettes St Michel', e: '🍪' },
      { t: 'Ice Tea Pêche', e: '🍑' },
      { t: 'Raisins secs bio', e: '🍇' },
    ],
  },
  excuse: {
    title: 'Excuses de Retard au Lycée',
    emoji: '⏰',
    items: [
      { t: 'Panne de réveil', e: '⏰' },
      { t: 'Grève SNCF / Bus', e: '🚌' },
      { t: 'Mon chien a vomi', e: '🐶' },
      { t: 'Coincé dans l’ascenseur', e: '🛗' },
      { t: 'Rendez-vous dentiste', e: '🦷' },
      { t: 'Changement d’heure', e: '⌚' },
      { t: 'Oublié ma carte de bus', e: '🪪' },
      { t: 'J’aidais une mamie', e: '👵' },
      { t: 'Pneu de scooter crevé', e: '🛵' },
      { t: 'Trompé de salle', e: '🚪' },
      { t: 'File à la boulangerie', e: '🥐' },
      { t: 'Convoqué chez le CPE', e: '📋' },
      { t: 'Pluie torrentielle', e: '🌧️' },
      { t: 'J’étais à l’infirmerie', e: '🩹' },
    ],
  },
  naruto: {
    title: 'Les Persos de Naruto',
    emoji: '🍥',
    items: [
      { t: 'Itachi Uchiha', e: '🐦‍⬛' },
      { t: 'Naruto Uzumaki', e: '🦊' },
      { t: 'Kakashi Hatake', e: '⚡' },
      { t: 'Sasuke Uchiha', e: '🐍' },
      { t: 'Jiraiya (Ero-Sennin)', e: '🐸' },
      { t: 'Madara Uchiha', e: '☄️' },
      { t: 'Pain / Nagato', e: '🌀' },
      { t: 'Shikamaru Nara', e: '♟️' },
      { t: 'Rock Lee', e: '🥋' },
      { t: 'Gaara du Désert', e: '⏳' },
      { t: 'Minato Namikaze', e: '✨' },
      { t: 'Might Guy (8 Portes)', e: '🔥' },
      { t: 'Sakura Haruno', e: '🌸' },
      { t: 'Danzo Shimura', e: '👁️' },
    ],
  },
};

const CARD_COLORS = [
  '#172554',
  '#1e1b4b',
  '#31102f',
  '#142e24',
  '#2e1d0f',
  '#3f1d24',
  '#27173a',
  '#112233',
  '#1e293b',
  '#3b0764',
];

export function generateDemoThemePack(rawTopic: string): ThemePack {
  const clean = rawTopic.trim();
  const lower = clean.toLowerCase();

  for (const [key, tpl] of Object.entries(DEMO_CUSTOM_TEMPLATES)) {
    if (lower.includes(key) || (key === 'snack' && lower.includes('distributeur')) || (key === 'excuse' && lower.includes('retard'))) {
      return {
        id: `demo-${Date.now()}`,
        title: tpl.title,
        emoji: tpl.emoji,
        category: 'Généré par IA (Mode Démo)',
        cards: tpl.items.map((item, idx) => ({
          id: `custom-${idx + 1}-${Date.now()}`,
          title: item.t,
          emoji: item.e.trim(),
          color: CARD_COLORS[idx % CARD_COLORS.length],
          roastS: `${item.t} en S-Tier : un grand classique du thème "${tpl.title}" !`,
          roastTrash: `${item.t} en Poubelle ?! Choix radical qui va diviser tout le groupe.`,
        })),
      };
    }
  }

  // Generic smart generator for any topic entered in Demo Mode
  const adjectives = [
    { suffix: 'Le Classique Absolu', emoji: '👑' },
    { suffix: 'La Pépite Sous-cotée', emoji: '💎' },
    { suffix: 'Le Choix Surcoté', emoji: '📣' },
    { suffix: 'Version Nostalgie', emoji: '📼' },
    { suffix: 'Le Boss Final', emoji: '🔥' },
    { suffix: 'L’Option Budget', emoji: '🪙' },
    { suffix: 'Le Plaisir Coupable', emoji: '😈' },
    { suffix: 'La Version Luxe', emoji: '✨' },
    { suffix: 'Le Choix du Dimanche', emoji: '🛋️' },
    { suffix: 'L’Intrus Mystère', emoji: '🎲' },
    { suffix: 'Le Favori de Twitter', emoji: '📱' },
    { suffix: 'La Catastrophe Totale', emoji: '💀' },
    { suffix: 'L’Édition Limitée', emoji: '🚀' },
    { suffix: 'Le Choix de Grand-Mère', emoji: '🍪' },
  ];

  const shortTopic = clean.length > 18 ? clean.slice(0, 18) : clean;

  return {
    id: `custom-${Date.now()}`,
    title: clean,
    emoji: '⚡',
    category: 'Thème Personnalisé',
    cards: adjectives.map((adj, idx) => ({
      id: `gen-${idx + 1}-${Date.now()}`,
      title: `${adj.suffix}`,
      emoji: adj.emoji,
      color: CARD_COLORS[idx % CARD_COLORS.length],
      roastS: `Mettre "${adj.suffix}" en S sur "${shortTopic}" : audacieux mais assumé !`,
      roastTrash: `"${adj.suffix}" direct en Poubelle : au moins tu ne fais pas dans la demi-mesure.`,
    })),
  };
}

export function generateDemoRoastComment(
  card: TierCard,
  tierId: TierId,
  intensity: RoastIntensity
): { comment: string; reactionEmoji: string } {
  if (tierId === 'S') {
    if (intensity === 'sympa') {
      return {
        comment:
          card.roastS ||
          `${card.emoji} ${card.title} en S-Tier ! Franchement c’est une valeur sûre, personne ne peut t’en vouloir.`,
        reactionEmoji: '👑',
      };
    }
    if (intensity === 'sans_pitie') {
      return {
        comment: `${card.emoji} ${card.title} en S-Tier ?! T’as récupéré tes goûts dans un rayon promo ou t’essayes juste de provoquer le chat ?`,
        reactionEmoji: '💀',
      };
    }
    return {
      comment:
        card.roastS ||
        `${card.emoji} ${card.title} direct en S-Tier ! Choix ultra-assumé, mais prépare ton bouclier dans les commentaires.`,
      reactionEmoji: '🔥',
    };
  }

  if (tierId === 'Trash') {
    if (intensity === 'sympa') {
      return {
        comment: `Bon, ${card.emoji} ${card.title} à la poubelle... C’est un peu sévère mais on respecte ton honnêteté !`,
        reactionEmoji: '😅',
      };
    }
    if (intensity === 'sans_pitie') {
      return {
        comment:
          card.roastTrash ||
          `Jeter ${card.emoji} ${card.title} en Poubelle sans trembler : même les haters sur X n’osaient pas aller aussi loin.`,
        reactionEmoji: '🚨',
      };
    }
    return {
      comment:
        card.roastTrash ||
        `${card.emoji} ${card.title} au fond de la Poubelle ! Tu viens officiellement de déclarer une guerre civile.`,
      reactionEmoji: '🗑️',
    };
  }

  // For A, B, C, D tiers if requested
  const tierLines: Record<string, { comment: string; reactionEmoji: string }> = {
    A: {
      comment: `${card.emoji} ${card.title} en A-Tier : juste aux portes de la légende, placement chirurgical.`,
      reactionEmoji: '⚡',
    },
    B: {
      comment: `${card.emoji} ${card.title} en B-Tier : le ventre mou de la diplomatie, tu mouilles pas trop le maillot.`,
      reactionEmoji: '⚖️',
    },
    C: {
      comment: `${card.emoji} ${card.title} en C-Tier : ça pique un peu, le message "surcoté" est bien passé.`,
      reactionEmoji: '😬',
    },
    D: {
      comment: `${card.emoji} ${card.title} en D-Tier : à deux doigts de la benne à ordures, sauvé par pitié.`,
      reactionEmoji: '🧊',
    },
  };

  return tierLines[tierId] || { comment: `${card.title} placé en ${tierId}.`, reactionEmoji: '🎯' };
}

export function generateDemoJudgment(
  themeTitle: string,
  placements: Record<string, TierId>,
  cards: TierCard[],
  intensity: RoastIntensity
): TierJudgment {
  const placedCards = cards.filter((c) => Boolean(placements[c.id]));
  const sCards = cards.filter((c) => placements[c.id] === 'S');
  const trashCards = cards.filter((c) => placements[c.id] === 'Trash');
  const bCards = cards.filter((c) => placements[c.id] === 'B');

  const topPick = sCards[0] || placedCards[0] || cards[0];
  const worstPick = trashCards[0] || placedCards[placedCards.length - 1] || cards[cards.length - 1];

  // Calculate a deterministic yet lively score out of 20
  let baseScore = 14;
  if (sCards.length > 5) baseScore -= 3; // Everything in S = NPC behavior
  if (trashCards.length === 0) baseScore -= 1; // Too scared to put anything in Trash
  if (bCards.length > 6) baseScore -= 2; // Too neutral
  if (intensity === 'sympa') baseScore = Math.min(19, baseScore + 3);
  if (intensity === 'sans_pitie') baseScore = Math.max(4, baseScore - 4);

  let title = 'Vrai Connaisseur';
  let badgeEmoji = '🏆';

  if (sCards.length >= 6) {
    title = 'Bisounours de l’Validation';
    badgeEmoji = '🧸';
  } else if (trashCards.length >= 5) {
    title = 'Sniper Sans Pitié';
    badgeEmoji = '🧨';
  } else if (intensity === 'sans_pitie' && baseScore <= 10) {
    title = 'Goûts de PNJ Certifiés';
    badgeEmoji = '🤡';
  } else if (baseScore >= 16) {
    title = 'Architecte du Bon Goût';
    badgeEmoji = '👑';
  } else {
    title = 'Pyromane du Débat';
    badgeEmoji = '🔥';
  }

  const summary =
    intensity === 'sans_pitie'
      ? `Sur "${themeTitle}", tu as réussi l’exploit de fâcher les puristes ET le grand public en même temps. Mettre ${topPick?.emoji} ${topPick?.title} tout en haut tout en sacrifiant ${worstPick?.emoji} ${worstPick?.title}, c’est du chaos pur.`
      : intensity === 'sympa'
      ? `Très belle Tier List sur "${themeTitle}" ! On sent une vraie personnalité avec ${topPick?.emoji} ${topPick?.title} au sommet et des choix assumés de bout en bout.`
      : `Une Tier List "${themeTitle}" qui sent la poudre ! Entre ${topPick?.emoji} ${topPick?.title} couronné et ${worstPick?.emoji} ${worstPick?.title} exécuté sur la place publique, le débat va durer toute la soirée.`;

  return {
    score: baseScore,
    title,
    badgeEmoji,
    summary,
    bestTake: `${topPick?.emoji || '🔥'} ${topPick?.title || 'Ton S-Tier'} au sommet : coup de maître indiscutable.`,
    worstTake: `${worstPick?.emoji || '💀'} ${worstPick?.title || 'Ton fond de classement'} sacrifié : décision qui va te coûter des amis.`,
    source: 'demo',
  };
}

export interface AlphabetteAppItem {
  id: string;
  name: string;
  tagline: string;
  url: string;
  isNew?: boolean;
  emoji: string;
}

export const ALPHABETTE_SUITE_APPS: AlphabetteAppItem[] = [
  {
    id: 'tierlist-chaos',
    name: 'TierList Chaos',
    tagline: 'Classements néon & commentateur IA Roast en direct',
    url: 'https://alphabette.fr',
    isNew: true,
    emoji: '🔥',
  },
  {
    id: 'goat-chevre',
    name: 'GOAT Chèvre The King',
    tagline: 'Le tribunal ultime des classements sportifs & légendes',
    url: 'https://alphabette.fr',
    isNew: true,
    emoji: '🐐',
  },
  {
    id: 'info-perso',
    name: 'Info Perso',
    tagline: 'Tableau de bord citoyen & informations essentielles',
    url: 'https://alphabette.fr',
    isNew: false,
    emoji: '📰',
  },
  {
    id: 'mots-croises',
    name: 'Mots & Lettres Studio',
    tagline: 'Défis quotidiens de vocabulaire et grilles rapides',
    url: 'https://alphabette.fr',
    isNew: false,
    emoji: '🔤',
  },
  {
    id: 'budget-clair',
    name: 'Budget Clair',
    tagline: 'Simulateur de dépenses et partages entre amis sans compte',
    url: 'https://alphabette.fr',
    isNew: true,
    emoji: '💶',
  },
  {
    id: 'quiz-flash',
    name: 'Quiz Flash Culture',
    tagline: 'Parties rapides en 60 secondes sur mobile',
    url: 'https://alphabette.fr',
    isNew: false,
    emoji: '⚡',
  },
];
