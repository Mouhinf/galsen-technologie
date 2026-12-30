/**
 * Données vérifiées des 10 réalisations professionnelles de Galsen Technologie.
 * Utilisé exclusivement par le script d'importation idempotent (scripts/upsert-portfolio-projects.ts)
 * et pour le mappage des galeries locales et alias d'URL existantes.
 * Les composants React lisent les projets dynamiquement depuis PostgreSQL via Prisma.
 */

export interface PortfolioProjectSeed {
  slug: string;
  aliasSlugs?: string[];
  title: string;
  category: string;
  sectorDetail: string;
  client: string;
  year: string | null;
  description: string;
  content: string;
  techStack: string[];
  imageUrl: string;
  mediaFolder: string | null;
  liveUrl: string | null;
  deploymentStatus: 'EN_PRODUCTION' | 'EN_ATTENTE_DEPLOIEMENT';
  published: boolean;
}

export const PORTFOLIO_CATEGORIES = [
  'Immobilier',
  'Tourisme et voyages',
  'Traduction et interprétation',
  'Automobile',
  'Services aux entreprises',
  'Technologie',
] as const;

export const PORTFOLIO_SLUG_ALIASES: Record<string, string> = {
  'linguere-digital': 'site-internet-pour-entreprise-informatique',
  'linguere-digital-innovation': 'site-internet-pour-entreprise-informatique',
  'assirik-tours': 'site-internet-pour-une-plateforme-multi-services',
  'scs': 'senegalese-consulting-services',
  'assirik-nettoiement': 'assirik-tours-nettoiement',
};

export const PORTFOLIO_HEADLINE_SLUGS: readonly string[] = [
  'sentrados',
  'terra-vision-immo',
  'alfayda-voyage',
  'senegalese-consulting-services',
  'diaz-automobile',
  'slaac-voyages',
];

export const PORTFOLIO_DISPLAY_ORDER: readonly string[] = [
  ...PORTFOLIO_HEADLINE_SLUGS,
  'site-internet-pour-une-plateforme-multi-services',
  'assirik-tours-nettoiement',
  'site-internet-pour-entreprise-informatique',
  'cheikhany-immo',
];

const PORTFOLIO_RANK = new Map<string, number>(
  PORTFOLIO_DISPLAY_ORDER.map((slug, index) => [slug, index])
);

export function sortPortfolioProjects<
  T extends { slug: string; imageUrl?: string | null; liveUrl?: string | null }
>(projects: readonly T[]): T[] {
  const headlineCount = PORTFOLIO_HEADLINE_SLUGS.length;
  return [...projects].sort((a, b) => {
    const aReady = a.liveUrl && a.imageUrl ? 0 : 1;
    const bReady = b.liveUrl && b.imageUrl ? 0 : 1;
    if (aReady !== bReady) return aReady - bReady;

    const aRankRaw = PORTFOLIO_RANK.get(a.slug);
    const bRankRaw = PORTFOLIO_RANK.get(b.slug);
    const aRank =
      aRankRaw === undefined
        ? headlineCount
        : aRankRaw < headlineCount
          ? aRankRaw
          : aRankRaw + 1;
    const bRank =
      bRankRaw === undefined
        ? headlineCount
        : bRankRaw < headlineCount
          ? bRankRaw
          : bRankRaw + 1;

    return aRank - bRank;
  });
}

export interface FallbackProjectRecord {
  id: string;
  title: string;
  slug: string;
  category: string;
  client: string | null;
  year: string | null;
  description: string;
  content: string;
  techStack: string;
  imageUrl: string;
  liveUrl: string | null;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FALLBACK_TIMESTAMP = new Date('2026-12-04T00:00:00.000Z');

/**
 * Construit un jeu de repli résilient basé sur les 10 réalisations vérifiées.
 * Utilisé uniquement lorsque la base PostgreSQL est temporairement indisponible
 * afin que /realisations et /realisations/[slug] ne s'affichent jamais vides.
 */
export function getFallbackProjects(): FallbackProjectRecord[] {
  const mapped: FallbackProjectRecord[] = PORTFOLIO_PROJECTS_SEED.filter((p) => p.published).map(
    (item) => ({
      id: `fallback-${item.slug}`,
      title: item.title,
      slug: item.slug,
      category: item.category,
      client: item.client,
      year: item.year,
      description: item.description,
      content: item.content,
      techStack: JSON.stringify(item.techStack),
      imageUrl: item.imageUrl,
      liveUrl: item.liveUrl,
      published: item.published,
      createdAt: FALLBACK_TIMESTAMP,
      updatedAt: FALLBACK_TIMESTAMP,
    })
  );
  return sortPortfolioProjects(mapped);
}

export const PORTFOLIO_MEDIA_FOLDERS: Record<string, string> = {
  'sentrados': 'sentrados',
  'terra-vision-immo': 'terra-vision-immo',
  'alfayda-voyage': 'alfayda-voyage',
  'senegalese-consulting-services': 'senegalese-consulting-services',
  'diaz-automobile': 'diaz-automobile',
  'slaac-voyages': 'slaac-voyages',
  'assirik-tours-nettoiement': 'assirik-tours-nettoiement',
  'site-internet-pour-entreprise-informatique': 'linguere-digital',
  'site-internet-pour-une-plateforme-multi-services': 'assirik-tours',
};

export const PORTFOLIO_PROJECTS_SEED: PortfolioProjectSeed[] = [
  {
    slug: 'sentrados',
    title: 'SENTRADOS',
    category: 'Traduction et interprétation',
    sectorDetail: 'Traduction et interprétation',
    client: 'SENTRADOS',
    year: null,
    description:
      "Conception du site web multilingue de SENTRADOS, agence de traduction professionnelle et d'interprétation implantée à Dakar Plateau. La plateforme structure les prestations par type de document, langue et profil client, facilite les demandes de devis en ligne et renforce la visibilité numérique de l'agence au Sénégal et à l'international.",
    content: `<h2>Contexte</h2>
<p>Implantée au cœur de Dakar Plateau (Rue Mouhamed 5), l'agence linguistique <strong>SENTRADOS</strong> accompagne les particuliers, les entreprises, les cabinets juridiques, les ONG et les institutions dans leurs besoins de traduction de documents officiels et d'interprétation de conférence. L'agence souhaitait disposer d'une présence digitale structurée, lisible et rassurante, capable de répondre aux exigences de confidentialité et de rigueur terminologique de sa clientèle locale et internationale.</p>

<h2>Objectifs</h2>
<ul>
  <li>Présenter clairement les différents domaines de traduction écrite (administrative, juridique, académique, technique, corporate) et d'interprétation de conférence.</li>
  <li>Proposer une navigation fluide adaptée aux profils variés des visiteurs : particuliers, étudiants en mobilité, entreprises, notaires et organisations internationales.</li>
  <li>Digitaliser et simplifier la prise de contact et le dépôt des demandes de devis tout en valorisant la confidentialité des dossiers (conformité Loi 2008-12).</li>
  <li>Soutenir le référencement naturel à Dakar et à l'international grâce à une architecture éditoriale thématique et multilingue.</li>
</ul>

<h2>Solution développée</h2>
<p>Galsen Technologie a conçu et développé une plateforme web rapide et éditorialement structurée sous <strong>Astro</strong> et <strong>Tailwind CSS</strong>. L'architecture organise l'offre autour d'entrées dédiées par typologie de documents (actes de naissance, diplômes, contrats, dossiers techniques), par combinaisons linguistiques et par profils clients. Le site intègre une interface trilingue (français, anglais, espagnol), un centre de ressources pratiques, une foire aux questions ainsi qu'un parcours direct de demande de devis.</p>

<h2>Fonctionnalités principales</h2>
<ul>
  <li>Architecture multi-pages dédiée aux prestations de traduction (administrative, juridique, diplômes, état civil, technique, académique, commerciale) et d'interprétation (simultanée, consécutive, matériel de conférence).</li>
  <li>Interface multilingue accessible en français, anglais et espagnol (FR / EN / ES).</li>
  <li>Pages dédiées aux combinaisons linguistiques (répertoire de 9 langues dont français, anglais, arabe, espagnol, portugais et wolof) et aux profils clients.</li>
  <li>Parcours structuré de demande de devis en ligne et présentation des étapes de traitement confidentiel des dossiers.</li>
  <li>Section guides pratiques, FAQ et pages d'engagements déontologiques optimisées pour le référencement naturel.</li>
</ul>`,
    techStack: ['Astro', 'Tailwind CSS', 'HTML5', 'CSS3'],
    imageUrl: '/projects/sentrados/desktop.webp',
    mediaFolder: 'sentrados',
    liveUrl: 'https://sentrados.com',
    deploymentStatus: 'EN_PRODUCTION',
    published: true,
  },
  {
    slug: 'terra-vision-immo',
    title: 'Terra Vision Immo',
    category: 'Immobilier',
    sectorDetail: 'Immobilier',
    client: 'Terra Vision Immo',
    year: null,
    description:
      "Développement de la plateforme immobilière de Terra Vision Immo au Sénégal : catalogue de biens à vendre et à louer, moteur de recherche multicritères par type de bien et quartier, fiches d'annonces détaillées, programmes neufs et parcours d'acquisition de prospects avec espace client et contact WhatsApp.",
    content: `<h2>Contexte</h2>
<p><strong>Terra Vision Immo</strong> est une agence immobilière opérant au Sénégal sur l'achat, la vente, la location, l'estimation, la gestion immobilière et l'accompagnement de la diaspora. Pour digitaliser son activité commerciale et valoriser son portefeuille varié (villas, appartements, terrains résidentiels, parcelles agricoles et coopératives d'habitat), l'agence avait besoin d'une plateforme immobilière moderne et structurée.</p>

<h2>Objectifs</h2>
<ul>
  <li>Centraliser et présenter le catalogue immobilier avec des informations claires : surface, nombre de pièces, localisation, statut foncier et tarif en FCFA.</li>
  <li>Offrir une recherche rapide dès la page d'accueil et des filtres précis par catégorie métier, opération (achat/location) et zone géographique.</li>
  <li>Faciliter la prise de contact des acheteurs, locataires, propriétaires et investisseurs de la diaspora.</li>
  <li>Fournir un écosystème digital évolutif intégrant programmes neufs, contenus éditoriaux et espace utilisateur.</li>
</ul>

<h2>Solution développée</h2>
<p>Galsen Technologie a développé la plateforme immobilière de Terra Vision Immo avec <strong>Next.js</strong>, <strong>React</strong> et <strong>Tailwind CSS</strong>, déployée sur <strong>Vercel</strong>. L'expérience met l'accès aux biens au premier plan grâce à une barre de recherche multicritères intégrée dès le hero et une page catalogue filtrable structurée autour des six catégories métier de l'agence. Chaque annonce est valorisée par ses médias, ses caractéristiques clés et des points de contact immédiats.</p>

<h2>Fonctionnalités principales</h2>
<ul>
  <li>Catalogue immobilier complet structuré en 6 catégories métier : Maisons & Villas, Appartements, Coopérative d'habitat, Terrains résidentiels, Terrains agricoles et Location de terrain.</li>
  <li>Moteur de recherche et filtrage par type de bien, quartier/ville (Dakar, Almadies, Plateau, Yoff, Saly, Mermoz, Ouakam, Ngor) et nature de transaction (achat ou location).</li>
  <li>Fiches d'annonces détaillées présentant galerie photos, superficie, configuration, prix en FCFA et mentions foncières (Titre Foncier, Bail, Délibération).</li>
  <li>Section dédiée aux programmes neufs, présentation des services d'accompagnement à 360°, blog immobilier et espace compte utilisateur (connexion/inscription).</li>
  <li>Parcours de captation de prospects via formulaires dédiés, assistant interactif et messagerie WhatsApp.</li>
</ul>`,
    techStack: ['Next.js', 'React', 'Tailwind CSS', 'Vercel'],
    imageUrl: '/projects/terra-vision-immo/desktop.webp',
    mediaFolder: 'terra-vision-immo',
    liveUrl: 'https://terravisionimmo.sn',
    deploymentStatus: 'EN_PRODUCTION',
    published: true,
  },
  {
    slug: 'alfayda-voyage',
    title: 'ALFAYDA VOYAGE',
    category: 'Tourisme et voyages',
    sectorDetail: 'Tourisme et voyages',
    client: 'ALFAYDA VOYAGE',
    year: null,
    description:
      "Création du site web d'ALFAYDA VOYAGE, agence de voyages basée à Sandaga (Dakar-Plateau) spécialisée dans les voyages spirituels — Omra, Hajj 2027, Ziarra de Fès — ainsi que la billetterie aérienne, l'assistance visa, l'assurance voyage et les hébergements, avec guides pratiques et parcours de demande de devis.",
    content: `<h2>Contexte</h2>
<p>Implantée à Sandaga, Dakar-Plateau, l'agence <strong>ALFAYDA VOYAGE</strong> accompagne les voyageurs sénégalais et la diaspora dans l'organisation de leurs pèlerinages (Omra, Hajj, Ziarra de Fès) et de leurs déplacements internationaux. L'agence recherchait une vitrine digitale claire, respectueuse de la dimension spirituelle de ses offres et conçue pour rassurer les familles à chaque étape de la préparation du départ.</p>

<h2>Objectifs</h2>
<ul>
  <li>Structurer lisiblement les deux grands pôles de l'agence : voyages spirituels et services de mobilité internationale.</li>
  <li>Accompagner les pèlerins grâce à des pages dédiées (Hajj 2027, Omra, Omra + Dubaï, Ziarra de Fès, comparatif de formules et calendrier des départs).</li>
  <li>Fluidifier les demandes de propositions personnalisées sur devis et les échanges directs par WhatsApp.</li>
  <li>Renforcer la visibilité sur les moteurs de recherche via des guides pratiques détaillés sur la préparation des voyages depuis Dakar.</li>
</ul>

<h2>Solution développée</h2>
<p>Galsen Technologie a réalisé une plateforme éditoriale et commerciale responsive pour <strong>ALFAYDA VOYAGE</strong>, combinant mise en page soignée en <strong>HTML5</strong> et <strong>Tailwind CSS</strong> avec une diffusion rapide via <strong>Cloudflare</strong>. La navigation distingue immédiatement les voyages spirituels des services de billetterie, visa, assurance et hébergement, tout en guidant l'utilisateur vers la page de demande de devis ou le conseiller WhatsApp.</p>

<h2>Fonctionnalités principales</h2>
<ul>
  <li>Pages dédiées aux voyages spirituels : Hajj 2027, Omra, Omra + Dubaï, Ziarra de Fès, comparateur de formules et calendrier des départs.</li>
  <li>Présentation détaillée des prestations de mobilité : billetterie aérienne, assistance visa, assurance voyage et recherche d'hébergements.</li>
  <li>Centre de guides pratiques (préparation de l'Omra depuis Dakar, formalités sanitaires et application Nusuk, choix des formules) et foire aux questions.</li>
  <li>Parcours de demande de devis personnalisé (/demande-devis) et bouton d'échange direct via WhatsApp.</li>
  <li>Structure de contenu optimisée pour le référencement naturel et lecture confortable sur mobile comme sur ordinateur.</li>
</ul>`,
    techStack: ['HTML5', 'Tailwind CSS', 'Cloudflare'],
    imageUrl: '/projects/alfayda-voyage/desktop.webp',
    mediaFolder: 'alfayda-voyage',
    liveUrl: 'https://alfaydavoyage.com',
    deploymentStatus: 'EN_PRODUCTION',
    published: true,
  },
  {
    slug: 'senegalese-consulting-services',
    aliasSlugs: ['scs'],
    title: 'Senegalese Consulting Services',
    category: 'Traduction et interprétation',
    sectorDetail: 'Traduction et interprétation',
    client: 'Senegalese Consulting Services (SCS)',
    year: null,
    description:
      "Développement de la plateforme institutionnelle de Senegalese Consulting Services (SCS), agence de traduction professionnelle et d'interprétation de conférence à Dakar. Le site organise les expertises écrites et orales par type de document et d'événement, intègre une recherche dédiée, des parcours de devis et un espace équipe.",
    content: `<h2>Contexte</h2>
<p>Basée à Dakar (Sénégal), <strong>Senegalese Consulting Services (SCS)</strong> accompagne les particuliers, entreprises, cabinets, ONG, ambassades et organisateurs d'événements dans leurs projets de traduction de documents et d'interprétation de conférence. L'entreprise souhaitait un outil institutionnel complet permettant d'exposer la richesse de ses prestations et d'orienter efficacement chaque profil de client.</p>

<h2>Objectifs</h2>
<ul>
  <li>Offrir une plateforme institutionnelle crédible reflétant la rigueur méthodologique et la conformité réglementaire (Loi 2008-12) de SCS.</li>
  <li>Détailler l'ensemble des expertises en traduction écrite et en interprétation de conférence, y compris les équipements techniques (cabines simultanées et matériel audio).</li>
  <li>Distinguer les parcours de demande de devis selon le besoin (traduction de document ou organisation d'une conférence multilingue).</li>
  <li>Améliorer la découvrabilité SEO par typologie de documents et par combinaisons linguistiques tout en proposant un espace dédié à l'équipe.</li>
</ul>

<h2>Solution développée</h2>
<p>Galsen Technologie a conçu et développé la plateforme de <strong>Senegalese Consulting Services</strong> avec <strong>Next.js</strong>, <strong>React</strong> et <strong>Tailwind CSS</strong>. L'architecture d'information s'articule autour de menus structurés, d'une fonction de recherche interne, de pages thématiques couvrant chaque document officiel et format d'interprétation, ainsi que d'un centre de ressources (tarifs, délais, méthodologie et FAQ).</p>

<h2>Fonctionnalités principales</h2>
<ul>
  <li>Catalogue complet des services de traduction : officielle et assermentée, académique, juridique, financière et bancaire, urgente, ainsi que des pages dédiées par document (diplôme, acte de naissance, dossier visa, contrat commercial, appels d'offres).</li>
  <li>Pôle interprétation de conférence détaillé : simultanée, consécutive, liaison, visioconférence, congrès hybrides, location de matériel audio et cabines à Dakar et Diamniadio (CICAD).</li>
  <li>Pages dédiées aux combinaisons linguistiques, aux profils clients et aux guides pratiques.</li>
  <li>Parcours de demande de devis ciblés, moteur de recherche intégré, intégration WhatsApp et lien vers l'espace équipe.</li>
  <li>Architecture SEO structurée et conformité de traitement confidentiel des documents.</li>
</ul>`,
    techStack: ['Next.js', 'React', 'Tailwind CSS'],
    imageUrl: '/projects/senegalese-consulting-services/desktop.webp',
    mediaFolder: 'senegalese-consulting-services',
    liveUrl: 'https://scs-consulting.net',
    deploymentStatus: 'EN_PRODUCTION',
    published: true,
  },
  {
    slug: 'diaz-automobile',
    title: 'Diaz Automobile',
    category: 'Automobile',
    sectorDetail: 'Automobile',
    client: 'Diaz Automobile',
    year: null,
    description:
      "Développement de la plateforme digitale de Diaz Automobile, showroom de vente et de location de véhicules à Dakar. Le site propose deux catalogues filtrables (vente et location), des fiches techniques complètes par véhicule avec tarifs en FCFA, disponibilité et contact téléphonique direct pour accélérer les demandes clients.",
    content: `<h2>Contexte</h2>
<p><strong>Diaz Automobile</strong> est un showroom automobile basé à Dakar, spécialisé dans la vente et la location de véhicules au Sénégal. Afin de digitaliser son parc automobile et d'offrir aux acheteurs et locataires une consultation transparente des modèles disponibles, le showroom avait besoin d'un catalogue en ligne rapide, élégant et orienté prise de contact.</p>

<h2>Objectifs</h2>
<ul>
  <li>Présenter distinctement le catalogue des véhicules disponibles à la vente et l'offre de location à Dakar.</li>
  <li>Permettre aux visiteurs de filtrer et consulter rapidement les caractéristiques clés de chaque véhicule (année, boîte de vitesse, carburant, prix en FCFA).</li>
  <li>Mettre en avant les garanties du showroom (dédouanement Port de Dakar, contrôle qualité des organes clés, essais sur rendez-vous).</li>
  <li>Réduire la friction commerciale en intégrant des appels à l'action téléphoniques directs depuis chaque fiche véhicule.</li>
</ul>

<h2>Solution développée</h2>
<p>Galsen Technologie a conçu et déployé la plateforme de <strong>Diaz Automobile</strong> avec <strong>Next.js</strong>, <strong>React</strong> et <strong>Tailwind CSS</strong> sur <strong>Vercel</strong>. L'interface adopte une identité visuelle showroom sombre et contrastée qui valorise chaque véhicule, accompagnée de pages catalogue dédiées à la vente (/vehicules/vente) et à la location (/vehicules/location) dotées d'un module de filtres et de conseils d'achat.</p>

<h2>Fonctionnalités principales</h2>
<ul>
  <li>Double catalogue structuré : véhicules disponibles à la vente et offres de réservation location.</li>
  <li>Panneau de filtres permettant d'affiner la recherche dans le parc automobile selon les critères du client.</li>
  <li>Fiches véhicules détaillées affichant disponibilité, année, transmission (automatique/manuelle), motorisation (essence/diesel) et tarif en FCFA.</li>
  <li>Accès direct à la fiche complète du véhicule et bouton d'appel téléphonique immédiat vers le showroom.</li>
  <li>Pages institutionnelles et d'accompagnement : À propos, FAQ, conseils d'achat à Dakar et page Contact.</li>
</ul>`,
    techStack: ['Next.js', 'React', 'Tailwind CSS', 'Vercel'],
    imageUrl: '/projects/diaz-automobile/desktop.webp',
    mediaFolder: 'diaz-automobile',
    liveUrl: 'https://diazautomobile.com',
    deploymentStatus: 'EN_PRODUCTION',
    published: true,
  },
  {
    slug: 'slaac-voyages',
    title: 'SLAAC Voyages',
    category: 'Tourisme et voyages',
    sectorDetail: 'Tourisme et mobilité internationale',
    client: 'SLAAC Voyages',
    year: null,
    description:
      "Conception de la plateforme bilingue FR/EN de SLAAC Voyages, agence de voyages, conciergerie touristique et réceptif DMC à Dakar Plateau. Le site présente les circuits au Sénégal, les transferts AIBD, les hébergements, les offres corporate et JOJ Dakar 2026 ainsi que les demandes de devis mobiles.",
    content: `<h2>Contexte</h2>
<p>Implantée à Dakar Plateau, <strong>SLAAC Voyages</strong> opère à la fois comme agence de voyages, conciergerie touristique et réceptif DMC pour les voyageurs internationaux, la diaspora et les délégations d'affaires. L'agence souhaitait une plateforme moderne capable d'adresser un public francophone et anglophone et de segmenter immédiatement ses visiteurs selon leur projet de déplacement.</p>

<h2>Objectifs</h2>
<ul>
  <li>Orienter rapidement chaque visiteur dès l'accueil selon sa situation : séjour réceptif au Sénégal, voyage à l'international ou déplacement d'affaires et délégations.</li>
  <li>Mettre en valeur les six pôles de prestations de l'agence ainsi que le dispositif dédié aux Jeux Olympiques de la Jeunesse Dakar 2026.</li>
  <li>Proposer une expérience bilingue (français / anglais) fluide et parfaitement lisible sur smartphone.</li>
  <li>Faciliter la conversion par des formulaires de devis directs et un accès immédiat à la conciergerie WhatsApp.</li>
</ul>

<h2>Solution développée</h2>
<p>Galsen Technologie a développé la plateforme web de <strong>SLAAC Voyages</strong> sous <strong>Next.js</strong>, <strong>React</strong> et <strong>Tailwind CSS</strong>, hébergée sur <strong>Vercel</strong>. Dès la page d'accueil, un module d'orientation express guide l'utilisateur vers les forfaits adaptés, complété par des pages détaillées pour les excursions, la billetterie, l'assistance visas, les hébergements et les guides de voyage.</p>

<h2>Fonctionnalités principales</h2>
<ul>
  <li>Plateforme bilingue français et anglais (FR / EN) adaptée aux voyageurs locaux, à la diaspora et aux délégations internationales.</li>
  <li>Orientation rapide en 3 parcours : accueil au Sénégal (transferts AIBD, résidences vérifiées, excursions), mobilité internationale (visas, billets, Omra, croisières) et voyages d'affaires / MICE.</li>
  <li>Présentation structurée des 6 pôles de prestations et page dédiée à l'accompagnement logistique JOJ Dakar 2026 (/dakar-2026).</li>
  <li>Catalogue d'excursions et circuits (Île de Gorée, Lac Rose, Delta du Saloum, Saint-Louis, Parc du Djoudj, Casamance) et espace guides.</li>
  <li>Formulaires de demande de devis intégrés et bouton de conciergerie WhatsApp optimisés pour la navigation mobile.</li>
</ul>`,
    techStack: ['Next.js', 'React', 'Tailwind CSS', 'Vercel'],
    imageUrl: '/projects/slaac-voyages/desktop.webp',
    mediaFolder: 'slaac-voyages',
    liveUrl: 'https://slaacvoyages.com',
    deploymentStatus: 'EN_PRODUCTION',
    published: true,
  },
  {
    slug: 'assirik-tours-nettoiement',
    aliasSlugs: ['assirik-nettoiement'],
    title: 'Assirik Tours Nettoiement',
    category: 'Services aux entreprises',
    sectorDetail: 'Nettoyage professionnel et services aux entreprises',
    client: 'Assirik Tours Nettoiement',
    year: null,
    description:
      "Création du site B2B et résidentiel d'Assirik Tours Nettoiement au Sénégal. La plateforme structure près de vingt prestations spécialisées (bureaux, hôtels, hôpitaux, sites industriels, désinfection), expose les protocoles par secteur d'activité et la méthode d'intervention en six étapes pour générer des demandes de devis qualifiées.",
    content: `<h2>Contexte</h2>
<p><strong>Assirik Tours Nettoiement</strong> intervient au Sénégal pour l'entretien, le nettoyage professionnel, l'assainissement et la désinfection de locaux professionnels et résidentiels. Pour renforcer son positionnement auprès des entreprises, administrations, hôtels et établissements de santé, l'entité souhaitait un site dédié exclusivement à son pôle propreté et hygiène.</p>

<h2>Objectifs</h2>
<ul>
  <li>Organiser clairement une offre étendue de prestations de nettoyage courant, spécialisé et industriel.</li>
  <li>Adresser les attentes spécifiques des décideurs B2B et institutionnels grâce à une entrée dédiée par secteur d'activité.</li>
  <li>Rassurer sur le sérieux opérationnel en détaillant la formation des agents et la méthode d'intervention du diagnostic au contrôle qualité.</li>
  <li>Convertir les visites professionnelles en demandes de devis gratuites via formulaire dédié et WhatsApp.</li>
</ul>

<h2>Solution développée</h2>
<p>Galsen Technologie a développé la plateforme dédiée <strong>nettoiement.assirik.tours</strong> avec <strong>Next.js</strong>, <strong>React</strong> et <strong>Tailwind CSS</strong>, hébergée sur <strong>Vercel</strong>. L'architecture met en avant des pages spécifiques pour chaque prestation et chaque secteur cible (bureaux, hôtellerie-restauration, santé, industrie-logistique, éducation, copropriétés), accompagnées d'une navigation claire et d'appels à l'action constants vers la demande de devis.</p>

<h2>Fonctionnalités principales</h2>
<ul>
  <li>Catalogue complet de prestations dédiées : bureaux et locaux administratifs, commerces, copropriétés, écoles, hôtels, gouvernantes, restaurants, hôpitaux et structures sanitaires, désinfection, assainissement, nettoyage industriel, entrepôts, vitres, fin de chantier et espaces verts.</li>
  <li>Navigation par secteurs d'activité (/secteurs) et page dédiée aux entreprises et institutions (/entreprises-et-institutions).</li>
  <li>Présentation transparente de la méthode d'intervention en 6 étapes (besoin, visite, proposition, intervention, contrôle qualité, suivi) et page dédiée à la formation des agents (/formation).</li>
  <li>Foire aux questions, parcours de demande de devis et prise de contact rapide par WhatsApp.</li>
  <li>Structure multi-pages responsive conçue pour capter les recherches professionnelles au Sénégal.</li>
</ul>`,
    techStack: ['Next.js', 'React', 'Tailwind CSS', 'Vercel'],
    imageUrl: '/projects/assirik-tours-nettoiement/desktop.webp',
    mediaFolder: 'assirik-tours-nettoiement',
    liveUrl: 'https://nettoiement.assirik.tours',
    deploymentStatus: 'EN_PRODUCTION',
    published: true,
  },
  {
    slug: 'cheikhany-immo',
    title: 'Cheikhany Immo',
    category: 'Immobilier',
    sectorDetail: 'Immobilier — Déploiement public en attente',
    client: 'Cheikhany Immo',
    year: null,
    description:
      "Accompagnement digital pour la plateforme immobilière Cheikhany Immo (cheikhanyimmo.com). Vérification réalisée en décembre 2026 : le nom de domaine est réservé chez l'hébergeur LWS et reste actuellement en attente de mise en ligne. Les captures authentiques et le lien actif seront publiés dès le déploiement public effectif.",
    content: `<h2>Statut du déploiement</h2>
<p><strong>Mise en ligne publique en attente :</strong> lors de la vérification technique effectuée sur le domaine <code>cheikhanyimmo.com</code>, l'adresse retourne actuellement la page par défaut du registrar/hébergeur LWS (domaine créé, site applicatif non encore pointé ou publié sur ce nom de domaine). Par souci de transparence et d'exactitude, aucune fausse capture n'est affichée et aucune fonctionnalité non vérifiable publiquement n'est présentée comme déjà en production.</p>

<h2>Contexte</h2>
<p><strong>Cheikhany Immo</strong> fait partie des projets immobiliers accompagnés par Galsen Technologie pour structurer la présence numérique d'une activité immobilière au Sénégal (présentation des biens, recherche immobilière et prise de contact commerciale).</p>

<h2>Prochaines étapes avant publication complète</h2>
<ul>
  <li>Finalisation du déploiement applicatif et de la configuration DNS sur <code>https://cheikhanyimmo.com</code>.</li>
  <li>Vérification en ligne des fonctionnalités effectivement déployées et de l'architecture technique finale.</li>
  <li>Ajout des captures d'écran authentiques (desktop, mobile et pages catalogue) ainsi que du lien actif depuis l'interface d'administration du portfolio.</li>
</ul>`,
    techStack: [],
    imageUrl: '',
    mediaFolder: null,
    liveUrl: null,
    deploymentStatus: 'EN_ATTENTE_DEPLOIEMENT',
    published: true,
  },
  {
    slug: 'site-internet-pour-entreprise-informatique',
    aliasSlugs: ['linguere-digital', 'linguere-digital-innovation'],
    title: 'Linguère Digital Innovation',
    category: 'Technologie',
    sectorDetail: 'Technologie et services numériques',
    client: 'Linguère Digital Innovation',
    year: '2026',
    description:
      "Conception et développement full stack de la plateforme institutionnelle de Linguère Digital Innovation, agence technologique basée à Dakar (Malika). Le site présente ses quatre pôles d'expertise (Informatique, Data Science, Marketing Digital, Formation), ses réalisations et son blog, avec un design system sur mesure, une API REST sécurisée et un back-office complet.",
    content: `<h2>Contexte</h2>
<p><strong>Linguère Digital Innovation</strong> est une agence technologique basée à Dakar (Malika), dirigée par Baye Demba Diack, spécialisée dans l'informatique, la data science, le marketing digital et la formation. L'entreprise souhaitait une plateforme institutionnelle complète et distinctive reflétant son positionnement technologique tout en lui permettant d'administrer ses contenus de façon autonome.</p>

<h2>Objectifs</h2>
<ul>
  <li>Valoriser les quatre pôles de services de l'agence (Informatique, Data Science, Marketing Digital et Formation) à travers des pages détaillées et une présentation institutionnelle claire.</li>
  <li>Concevoir une identité visuelle sur mesure et performante sans dépendre d'un framework CSS tiers.</li>
  <li>Doter l'équipe d'une interface d'administration sécurisée et d'une API REST pour gérer services, réalisations, articles de blog, témoignages et messages entrants.</li>
  <li>Garantir une expérience responsive sur mobile, tablette et ordinateur avec prise de contact directe par formulaire et WhatsApp.</li>
</ul>

<h2>Solution développée</h2>
<p>Galsen Technologie a développé l'ensemble de la plateforme full stack de <strong>Linguère Digital Innovation</strong>. Le frontend repose sur un design system sur mesure en <strong>HTML5</strong>, <strong>CSS3</strong> et <strong>JavaScript Vanilla</strong> (animations canvas, effets d'apparition et typographie fluide), couplé à un backend <strong>Node.js / Express.js</strong> avec <strong>Sequelize ORM</strong> (SQLite / MySQL), authentification <strong>JWT</strong>, envoi d'emails via <strong>Nodemailer</strong> et déploiement sur environnement <strong>Apache / cPanel</strong>.</p>

<h2>Fonctionnalités principales</h2>
<ul>
  <li>Pages publiques complètes : Accueil, À propos (vision et direction), Services (vue globale et 4 pages dédiées Informatique, Data Science, Marketing Digital, Formation), Réalisations, Blog et Contact.</li>
  <li>Interface d'administration protégée par authentification JWT offrant un CRUD complet sur les services, projets, articles, témoignages, messages et paramètres du site.</li>
  <li>API REST sécurisée intégrant validation des entrées, hachage des mots de passe (bcryptjs), limitation de débit et protection anti-spam.</li>
  <li>Système d'emails transactionnels automatiques via Nodemailer et accès rapide à l'équipe par WhatsApp.</li>
  <li>Architecture responsive compatible mobile, tablette et desktop avec respect des bonnes pratiques d'accessibilité.</li>
</ul>`,
    techStack: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'Node.js',
      'Express.js',
      'Sequelize',
      'MySQL',
      'JWT',
      'REST API',
    ],
    imageUrl: '/projects/linguere-digital/desktop.webp',
    mediaFolder: 'linguere-digital',
    liveUrl: 'https://lingueredigital.com',
    deploymentStatus: 'EN_PRODUCTION',
    published: true,
  },
  {
    slug: 'site-internet-pour-une-plateforme-multi-services',
    aliasSlugs: ['assirik-tours'],
    title: 'Assirik Tours',
    category: 'Tourisme et voyages',
    sectorDetail: 'Tourisme et voyages',
    client: 'Assirik Tours',
    year: '2025',
    description:
      "Développement de la plateforme web bilingue d'Assirik Tours, agence de voyages dakaroise proposant billetterie aérienne, assistance visa et séjours sur mesure depuis le Sénégal (Sénégal, Omra, Maroc, Turquie, Dubaï, Europe). Le site intègre une recherche rapide de voyage, des fiches destinations, des offres prêtes à réserver et un support WhatsApp direct.",
    content: `<h2>Contexte</h2>
<p>Basée à Dakar, l'agence <strong>Assirik Tours</strong> accompagne les voyageurs particuliers et professionnels dans l'organisation de leurs vols, formalités de visa et séjours sur mesure au Sénégal et à l'international (Omra, Maroc, Turquie, Dubaï, Europe). Après une première plateforme multi-services, l'activité voyages dispose aujourd'hui d'un site dédié sur <strong>assirik.tours</strong> conçu pour clarifier l'offre et fluidifier la prise de contact avec les conseillers.</p>

<h2>Objectifs</h2>
<ul>
  <li>Centraliser l'ensemble des besoins du voyageur autour d'un interlocuteur unique : billetterie, assistance visa, hébergements, transferts aéroport et circuits.</li>
  <li>Permettre aux visiteurs d'initier rapidement leur recherche de voyage dès l'écran d'accueil et d'explorer les destinations phares.</li>
  <li>Proposer une expérience bilingue (FR / EN) et des guides pratiques utiles aux passagers au départ du Sénégal.</li>
  <li>Accélérer les demandes commerciales grâce à une intégration WhatsApp réactive et des formulaires adaptés.</li>
</ul>

<h2>Solution développée</h2>
<p>Galsen Technologie a conçu et développé la plateforme d'<strong>Assirik Tours</strong> avec <strong>Next.js</strong>, <strong>React</strong>, <strong>TypeScript</strong> et <strong>Tailwind CSS</strong>, adossée à une architecture <strong>Node.js / API REST</strong>. Le site s'ouvre sur un module de recherche rapide (destination, région, date de départ, nombre de voyageurs) et organise les contenus en rubriques claires : Destinations, Offres, Billetterie, Services, À propos, Blog et Contact.</p>

<h2>Fonctionnalités principales</h2>
<ul>
  <li>Barre de recherche rapide dès le hero (destination, région, date de départ et voyageurs) avec suivi par conseiller.</li>
  <li>Pages dédiées aux destinations phares (Lac Rose, Île de Gorée, Casamance, Saly-Portudal) et offres prêtes à réserver.</li>
  <li>Présentation complète des services autour du billet : assistance visa, voyages sur-mesure entreprise, hôtels, véhicule avec chauffeur, transferts aéroport et assurance voyage.</li>
  <li>Interface bilingue FR / EN, espace blog et guides terrain (droits des passagers, préparation Omra, saisons au Sénégal).</li>
  <li>Parcours de contact simplifié et intégration WhatsApp directe pour une réponse rapide sur mobile et desktop.</li>
</ul>`,
    techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'API REST'],
    imageUrl: '/projects/assirik-tours/desktop.webp',
    mediaFolder: 'assirik-tours',
    liveUrl: 'https://assirik.tours',
    deploymentStatus: 'EN_PRODUCTION',
    published: true,
  },
];
