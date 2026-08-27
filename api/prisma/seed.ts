/**
 * Jeu de démonstration ME TIME Genève.
 * Données réalistes : tarifs genevois en CHF, agenda rempli, historique client.
 * Relancer avec `npm run db:reset`.
 */
import { PrismaClient, BookingStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { fromZonedTime } from 'date-fns-tz';

const prisma = new PrismaClient();
const TZ = 'Europe/Zurich';
/**
 * Les visuels sont servis depuis `web/public/img` : la démonstration reste
 * autonome, rapide et lisible même sans connexion correcte chez le client.
 * Le paramètre `id` reprend l'identifiant Unsplash d'origine (voir README).
 */
const img = (id: string) => `/img/${id.split('-')[0]}.jpg`;

const pad = (n: number) => String(n).padStart(2, '0');
const dateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/// Construit un instant à partir d'une date civile genevoise + minutes depuis minuit.
const at = (day: Date, minutes: number) =>
  fromZonedTime(`${dateStr(day)}T${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00`, TZ);
const addDays = (d: Date, n: number) => {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};
const ref = () => `MT-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

async function main() {
  // Toutes les dates du jeu de démonstration sont relatives à cet instant.
  const today = new Date();

  console.log('→ Nettoyage…');
  await prisma.booking.deleteMany();
  await prisma.timeOff.deleteMany();
  await prisma.workingHour.deleteMany();
  await prisma.staffService.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.service.deleteMany();
  await prisma.category.deleteMany();
  await prisma.post.deleteMany();
  await prisma.galleryImage.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.user.deleteMany();

  const pw = await bcrypt.hash('demo1234', 10);

  // ─────────────────────────── Catalogue ───────────────────────────
  console.log('→ Catalogue…');
  const categoryData = [
    { name: 'Soins du visage', slug: 'visage', icon: '🌸', position: 1 },
    { name: 'Massages & Rituels', slug: 'massages', icon: '🕯️', position: 2 },
    { name: 'Coiffure', slug: 'coiffure', icon: '✂️', position: 3 },
    { name: 'Onglerie', slug: 'onglerie', icon: '💅', position: 4 },
    { name: 'Regard', slug: 'regard', icon: '👁️', position: 5 },
  ];
  const categories: Record<string, string> = {};
  for (const c of categoryData) {
    const created = await prisma.category.create({ data: c });
    categories[c.slug] = created.id;
  }

  const serviceData = [
    // Visage
    { slug: 'visage', name: 'Soin Signature ME TIME', description: "Notre soin emblématique : double nettoyage, gommage enzymatique, modelage du visage et masque sur-mesure. Le rituel complet pour retrouver un teint lumineux.", durationMin: 60, priceCents: 18000, imageUrl: img('1570172619644-dfd03ed5d881'), featured: true, position: 1 },
    { slug: 'visage', name: 'Éclat Vitamine C', description: "Un soin coup d'éclat immédiat, idéal avant un événement. Peaux ternes et fatiguées.", durationMin: 45, priceCents: 14000, imageUrl: img('1552693673-1bf958298935'), position: 2 },
    { slug: 'visage', name: "Hydra'Peel Expert", description: 'Nettoyage profond par aspiration, exfoliation douce et infusion de sérums hydratants. Sans éviction sociale.', durationMin: 75, priceCents: 22000, imageUrl: img('1515377905703-c4788e51af15'), featured: true, position: 3 },
    { slug: 'visage', name: 'Anti-âge Absolu', description: 'Protocole liftant aux peptides avec radiofréquence et massage kobido. Résultats visibles dès la première séance.', durationMin: 90, priceCents: 28000, imageUrl: img('1540555700478-4be289fbecef'), position: 4 },
    // Massages
    { slug: 'massages', name: 'Massage Relaxant Californien', description: 'Des mouvements longs et enveloppants pour relâcher totalement les tensions. Huile bio à la fleur de tiaré.', durationMin: 60, priceCents: 16000, imageUrl: img('1544161515-4ab6ce6db874'), featured: true, position: 1 },
    { slug: 'massages', name: 'Rituel Pierres Chaudes', description: 'Basaltes volcaniques chauffés à 55°C posés sur les points d\'énergie. Idéal en hiver genevois.', durationMin: 75, priceCents: 19500, imageUrl: img('1600334089648-b0d9d3028eb2'), position: 2 },
    { slug: 'massages', name: 'Deep Tissue Sportif', description: 'Travail profond sur les nœuds musculaires, dos et nuque. Pour les postures de bureau.', durationMin: 60, priceCents: 17500, imageUrl: img('1544161515-4ab6ce6db874'), position: 3 },
    { slug: 'massages', name: 'Rituel Duo', description: 'Deux praticiennes, deux tables, une parenthèse à partager. Thé et douceurs offerts.', durationMin: 90, priceCents: 38000, imageUrl: img('1560750588-73207b1ef5b8'), position: 4 },
    // Coiffure
    { slug: 'coiffure', name: 'Coupe & Brushing', description: 'Diagnostic, shampooing traitant, coupe personnalisée et coiffage.', durationMin: 60, priceCents: 9500, imageUrl: img('1522337360788-8b13dee7a37e'), position: 1 },
    { slug: 'coiffure', name: 'Balayage & Soin Botox', description: 'Balayage sur-mesure, patine et soin reconstructeur. Prévoir 2h30.', durationMin: 150, priceCents: 28000, imageUrl: img('1580618672591-eb180b1a973f'), featured: true, position: 2 },
    { slug: 'coiffure', name: 'Brushing Express', description: 'Un coiffage impeccable en 30 minutes, entre deux rendez-vous.', durationMin: 30, priceCents: 5500, imageUrl: img('1580618672591-eb180b1a973f'), position: 3 },
    // Onglerie
    { slug: 'onglerie', name: 'Manucure Russe', description: 'La technique à sec qui offre une finition nette et une tenue de 4 semaines.', durationMin: 75, priceCents: 11000, imageUrl: img('1519014816548-bf5fe059798b'), featured: true, position: 1 },
    { slug: 'onglerie', name: 'Pose Gel Complète', description: 'Rallongement et renforcement au gel, forme et couleur au choix.', durationMin: 90, priceCents: 14000, imageUrl: img('1604654894610-df63bc536371'), position: 2 },
    { slug: 'onglerie', name: 'Beauté des Pieds', description: 'Soin complet, ponçage, cuticules et vernis semi-permanent.', durationMin: 60, priceCents: 9500, imageUrl: img('1519014816548-bf5fe059798b'), position: 3 },
    // Regard
    { slug: 'regard', name: 'Rehaussement de Cils', description: 'Une courbure naturelle qui ouvre le regard, tenue 6 à 8 semaines. Teinture incluse.', durationMin: 60, priceCents: 12000, imageUrl: img('1487412947147-5cebf100ffc2'), position: 1 },
    { slug: 'regard', name: 'Extensions Volume Russe', description: 'Pose cil à cil pour un volume intense et sur-mesure. Remplissage conseillé à 3 semaines.', durationMin: 120, priceCents: 19000, imageUrl: img('1487412947147-5cebf100ffc2'), featured: true, position: 2 },
    { slug: 'regard', name: 'Restructuration Sourcils', description: 'Épilation à la cire, coloration et brossage pour une ligne parfaite.', durationMin: 30, priceCents: 6500, imageUrl: img('1512290923902-8a9f81dc236c'), position: 3 },
  ];

  const services: Record<string, { id: string; durationMin: number; priceCents: number }> = {};
  for (const { slug, ...s } of serviceData) {
    const created = await prisma.service.create({
      data: { ...s, categoryId: categories[slug] },
    });
    services[s.name] = created;
  }

  // ─────────────────────────── Équipe ───────────────────────────
  console.log('→ Équipe…');
  const teamData = [
    {
      firstName: 'Nathalie', lastName: 'Berger', email: 'nathalie@metime.ch', role: 'ADMIN' as const,
      title: 'Fondatrice & Experte Soins Visage',
      bio: "Après quinze ans dans la cosmétique de luxe entre Paris et Genève, Nathalie a ouvert ME TIME en 2019 avec une idée simple : offrir aux Genevoises un vrai moment pour elles.",
      photoUrl: img('1508214751196-bcfd4ca60f91'),
      handles: ['Soin Signature ME TIME', 'Éclat Vitamine C', "Hydra'Peel Expert", 'Anti-âge Absolu'],
    },
    {
      firstName: 'Camille', lastName: 'Rousseau', email: 'camille@metime.ch', role: 'STAFF' as const,
      title: 'Praticienne Spa & Massages',
      bio: 'Formée aux techniques suédoises et balinaises, Camille adapte chaque massage à la morphologie et aux tensions du jour.',
      photoUrl: img('1580489944761-15a19d654956'),
      handles: ['Massage Relaxant Californien', 'Rituel Pierres Chaudes', 'Deep Tissue Sportif', 'Rituel Duo'],
    },
    {
      firstName: 'Julia', lastName: 'Ferreira', email: 'julia@metime.ch', role: 'STAFF' as const,
      title: 'Praticienne Spa',
      bio: "Julia pratique le massage depuis douze ans. Sa spécialité : le deep tissue, qu'elle dose au millimètre pour soulager sans jamais brusquer.",
      photoUrl: img('1544005313-94ddf0286df2'),
      handles: ['Massage Relaxant Californien', 'Rituel Pierres Chaudes', 'Deep Tissue Sportif', 'Rituel Duo'],
    },
    {
      firstName: 'Aïcha', lastName: 'Benali', email: 'aicha@metime.ch', role: 'STAFF' as const,
      title: 'Prothésiste Ongulaire',
      bio: "Championne suisse de nail art 2023, Aïcha est notre référence pour la manucure russe et les poses les plus créatives.",
      photoUrl: img('1531123897727-8f129e1688ce'),
      handles: ['Manucure Russe', 'Pose Gel Complète', 'Beauté des Pieds'],
    },
    {
      firstName: 'Elena', lastName: 'Marchetti', email: 'elena@metime.ch', role: 'STAFF' as const,
      title: 'Coiffeuse Coloriste',
      bio: "Spécialiste du balayage lumineux et des colorations végétales, Elena nous a rejoints après huit ans à Milan.",
      photoUrl: img('1494790108377-be9c29b29330'),
      handles: ['Coupe & Brushing', 'Balayage & Soin Botox', 'Brushing Express'],
    },
    {
      firstName: 'Chloé', lastName: 'Favre', email: 'chloe@metime.ch', role: 'STAFF' as const,
      title: 'Experte du Regard',
      bio: 'Précision millimétrée et patience infinie : Chloé sublime les regards depuis six ans, cil par cil.',
      photoUrl: img('1438761681033-6461ffad8d80'),
      handles: ['Rehaussement de Cils', 'Extensions Volume Russe', 'Restructuration Sourcils'],
    },
  ];

  const staffList: { id: string; name: string; serviceIds: string[] }[] = [];
  for (const [i, t] of teamData.entries()) {
    const user = await prisma.user.create({
      data: {
        email: t.email, passwordHash: pw, firstName: t.firstName, lastName: t.lastName,
        role: t.role, avatarUrl: t.photoUrl, phone: `+41 22 340 1${pad(i)} ${pad(i)}`,
      },
    });
    const staff = await prisma.staff.create({
      data: { userId: user.id, title: t.title, bio: t.bio, photoUrl: t.photoUrl, position: i },
    });

    const serviceIds = t.handles.map((h) => services[h].id);
    await prisma.staffService.createMany({
      data: serviceIds.map((serviceId) => ({ staffId: staff.id, serviceId })),
    });

    // Institut ouvert du mardi au samedi, avec pause déjeuner 13h–14h.
    // Elena (coiffure) commence plus tard le jeudi, Chloé ne travaille pas le mardi.
    for (const weekday of [2, 3, 4, 5, 6]) {
      if (t.firstName === 'Chloé' && weekday === 2) continue;
      const closesAt = weekday === 6 ? 17 * 60 : 19 * 60;
      const opensAt = t.firstName === 'Elena' && weekday === 4 ? 11 * 60 : 9 * 60;
      await prisma.workingHour.createMany({
        data: [
          { staffId: staff.id, weekday, startMin: opensAt, endMin: 13 * 60 },
          { staffId: staff.id, weekday, startMin: 14 * 60, endMin: closesAt },
        ],
      });
    }

    staffList.push({ id: staff.id, name: t.firstName, serviceIds });
  }

  // Un congé à venir, pour montrer la gestion d'indisponibilité dans l'agenda.
  const camille = staffList.find((s) => s.name === 'Camille')!;
  const holidayStart = addDays(new Date(), 9);
  await prisma.timeOff.create({
    data: {
      staffId: camille.id,
      startAt: at(holidayStart, 0),
      endAt: at(addDays(holidayStart, 4), 23 * 60 + 59),
      reason: 'Congés',
    },
  });

  // ─────────────────────────── Clientèle ───────────────────────────
  console.log('→ Clientèle…');
  const clientData = [
    { firstName: 'Sophie', lastName: 'Dumont', email: 'sophie@demo.ch', phone: '+41 79 412 33 21', loyaltyPoints: 340, notes: 'Peau sensible — éviter les actifs parfumés. Préfère les rendez-vous en fin de journée.', birthday: '1991-04-12' },
    { firstName: 'Laura', lastName: 'Meier', email: 'laura.meier@example.ch', phone: '+41 79 221 08 44', loyaltyPoints: 180, notes: 'Allergie au vernis contenant du HEMA.', birthday: '1988-09-03' },
    { firstName: 'Inès', lastName: 'Perrin', email: 'ines.perrin@example.ch', phone: '+41 78 655 12 90', loyaltyPoints: 95, birthday: '1995-01-27' },
    { firstName: 'Marie', lastName: 'Schneider', email: 'marie.s@example.ch', phone: '+41 76 330 71 15', loyaltyPoints: 420, notes: 'Cliente fidèle depuis l\'ouverture. Toujours avec Camille.', birthday: '1979-11-08' },
    { firstName: 'Jasmine', lastName: 'Haddad', email: 'jasmine.h@example.ch', phone: '+41 79 887 20 63', loyaltyPoints: 60 },
    { firstName: 'Clara', lastName: 'Bosson', email: 'clara.bosson@example.ch', phone: '+41 78 112 45 09', loyaltyPoints: 210, notes: 'Aime le thé matcha à l\'accueil.' },
    { firstName: 'Valérie', lastName: 'Rochat', email: 'valerie.r@example.ch', phone: '+41 79 004 88 31', loyaltyPoints: 150 },
    { firstName: 'Nadia', lastName: 'Kovač', email: 'nadia.k@example.ch', phone: '+41 76 559 27 74', loyaltyPoints: 75 },
    { firstName: 'Émilie', lastName: 'Girard', email: 'emilie.g@example.ch', phone: '+41 79 663 91 02', loyaltyPoints: 265, notes: 'Prévoir un créneau large, arrive souvent 10 min en retard.' },
    { firstName: 'Léa', lastName: 'Fontaine', email: 'lea.f@example.ch', phone: '+41 78 240 16 58', loyaltyPoints: 30 },
    { firstName: 'Sarah', lastName: 'Zbinden', email: 'sarah.z@example.ch', phone: '+41 79 771 34 26', loyaltyPoints: 190 },
    { firstName: 'Manon', lastName: 'Deletraz', email: 'manon.d@example.ch', phone: '+41 76 918 55 40', loyaltyPoints: 110 },
  ];

  const clients = [];
  for (const [i, c] of clientData.entries()) {
    // Ancienneté échelonnée sur trois ans : une cliente avec un historique de
    // 90 jours ne peut pas être « inscrite aujourd'hui ».
    const seniorityDays = 150 + ((i * 97) % 950);
    clients.push(
      await prisma.user.create({
        data: {
          ...c, passwordHash: pw, role: 'CLIENT',
          birthday: c.birthday ? new Date(c.birthday) : undefined,
          createdAt: addDays(today, -seniorityDays),
        },
      }),
    );
  }

  // ─────────────────────────── Réservations ───────────────────────────
  console.log('→ Réservations…');
  const serviceList = Object.entries(services).map(([name, s]) => ({ name, ...s }));
  const staffFor = (serviceId: string) => staffList.filter((s) => s.serviceIds.includes(serviceId));

  // Créneaux occupés par praticienne, pour ne jamais générer deux rendez-vous qui se chevauchent.
  const busy = new Map<string, { start: number; end: number }[]>();
  const tryBook = async (day: Date, startMin: number, status: BookingStatus, seed: number) => {
    const service = serviceList[seed % serviceList.length];
    const candidates = staffFor(service.id);
    if (!candidates.length) return false;
    const staff = candidates[seed % candidates.length];

    const endMin = startMin + service.durationMin;
    if (endMin > (day.getDay() === 6 ? 17 * 60 : 19 * 60)) return false;
    // Respecte la pause déjeuner.
    if (startMin < 13 * 60 && endMin > 13 * 60) return false;

    const key = `${staff.id}|${dateStr(day)}`;
    const taken = busy.get(key) ?? [];
    if (taken.some((t) => startMin < t.end && endMin > t.start)) return false;
    taken.push({ start: startMin, end: endMin });
    busy.set(key, taken);

    const client = clients[seed % clients.length];
    await prisma.booking.create({
      data: {
        reference: ref(), clientId: client.id, serviceId: service.id, staffId: staff.id,
        startAt: at(day, startMin), endAt: at(day, endMin),
        status, priceCents: service.priceCents,
        clientNote: seed % 7 === 0 ? 'Je serai peut-être 5 minutes en retard, merci !' : undefined,
      },
    });
    return true;
  };

  // Historique : 90 derniers jours, pour alimenter les statistiques et les fiches clientes.
  let seed = 0;
  for (let d = 90; d >= 1; d--) {
    const day = addDays(today, -d);
    if (![2, 3, 4, 5, 6].includes(day.getDay())) continue;
    for (const startMin of [9 * 60, 10 * 60 + 30, 14 * 60, 15 * 60 + 30, 17 * 60]) {
      if ((seed * 7) % 5 !== 0) await tryBook(day, startMin, 'COMPLETED', seed);
      seed++;
    }
  }

  // À venir : aujourd'hui bien rempli (l'écran que la gérante regarde en premier), puis 14 jours.
  for (let d = 0; d <= 14; d++) {
    const day = addDays(today, d);
    if (![2, 3, 4, 5, 6].includes(day.getDay())) continue;
    const starts = d === 0
      ? [9 * 60, 10 * 60, 11 * 60, 14 * 60, 15 * 60, 16 * 60, 17 * 60, 18 * 60]
      : [9 * 60 + 30, 11 * 60, 14 * 60 + 30, 16 * 60];
    for (const startMin of starts) {
      // Ne pas créer de rendez-vous déjà passé aujourd'hui : ils doivent rester cohérents avec l'heure.
      const isPast = at(day, startMin) < new Date();
      await tryBook(day, startMin, isPast ? 'COMPLETED' : 'CONFIRMED', seed++);
    }
  }

  // Sophie (le compte de démonstration) doit toujours avoir un rendez-vous à venir bien visible.
  const sophie = clients[0];
  const signature = services['Soin Signature ME TIME'];
  const nathalie = staffList.find((s) => s.name === 'Nathalie')!;
  let demoDay = addDays(today, 2);
  while (![2, 3, 4, 5, 6].includes(demoDay.getDay())) demoDay = addDays(demoDay, 1);
  const demoKey = `${nathalie.id}|${dateStr(demoDay)}`;
  const demoTaken = busy.get(demoKey) ?? [];
  let demoStart = 10 * 60;
  while (demoTaken.some((t) => demoStart < t.end && demoStart + signature.durationMin > t.start)) {
    demoStart += 30;
  }
  await prisma.booking.create({
    data: {
      reference: ref(), clientId: sophie.id, serviceId: signature.id, staffId: nathalie.id,
      startAt: at(demoDay, demoStart), endAt: at(demoDay, demoStart + signature.durationMin),
      status: 'CONFIRMED', priceCents: signature.priceCents,
    },
  });

  // ─────────────────────────── Contenu ───────────────────────────
  console.log('→ Publications, galerie, offres…');
  const nathalieUser = await prisma.user.findUnique({ where: { email: 'nathalie@metime.ch' } });
  const posts = [
    {
      title: 'Le Rituel Signature ME TIME arrive à Genève',
      excerpt: 'Soixante minutes pensées comme une respiration, entre kobido et actifs suisses.',
      body: "Nous avons passé six mois à concevoir ce protocole avec notre laboratoire partenaire à Vevey. Double nettoyage, gommage enzymatique aux fruits alpins, modelage kobido inspiré du lifting japonais, puis un masque choisi selon votre diagnostic du jour.\n\nLe soin se termine par un temps de repos dans notre salon de thé, avec une infusion maison. Parce qu'un soin réussi ne se mesure pas seulement sur la peau.\n\nDisponible dès maintenant à la réservation dans l'application.",
      imageUrl: img('1540555700478-4be289fbecef'),
      daysAgo: 3,
    },
    {
      title: 'Peau et hiver genevois : nos cinq réflexes',
      excerpt: 'La bise, le chauffage et le lac : votre peau encaisse beaucoup entre novembre et mars.',
      body: "1. Passez à une texture plus riche dès que les températures descendent sous 8°C.\n2. Ne renoncez jamais au SPF : la réverbération sur le lac reste forte même en janvier.\n3. Humidifiez votre chambre — le chauffage assèche plus que le froid.\n4. Espacez les gommages à une fois par semaine maximum.\n5. Buvez chaud et souvent : l'hydratation se joue aussi de l'intérieur.\n\nEt si le teint reste terne, notre soin Éclat Vitamine C fait des merveilles en 45 minutes.",
      imageUrl: img('1515377905703-c4788e51af15'),
      daysAgo: 12,
    },
    {
      title: 'Bienvenue à Elena, notre coloriste',
      excerpt: "Huit ans à Milan, une spécialité : le balayage qui a l'air d'être né avec vous.",
      body: "Elena Marchetti rejoint l'équipe ME TIME. Formée chez Aldo Coppola, elle a passé les huit dernières années à Milan où elle s'est spécialisée dans le balayage lumineux et les colorations végétales.\n\nSa philosophie : « Une couleur réussie, c'est une couleur qu'on ne remarque pas — on remarque la personne. »\n\nElena reçoit du mardi au samedi. Ses créneaux sont ouverts dans l'application.",
      imageUrl: img('1633681926022-84c23e8cb2d6'),
      daysAgo: 21,
    },
    {
      title: 'Nos coffrets cadeaux sont disponibles',
      excerpt: 'Un rituel à offrir, valable douze mois dans tout l\'institut.',
      body: "Les coffrets ME TIME sont disponibles à l'accueil et sur simple demande dans l'application. Trois formules : Découverte (120 CHF), Signature (180 CHF) et Prestige (280 CHF).\n\nChaque coffret est présenté dans un écrin doré et reste valable douze mois. Les bénéficiaires réservent ensuite leur créneau directement depuis l'application.",
      imageUrl: img('1631730486572-226d1f595b68'),
      daysAgo: 34,
    },
  ];
  for (const { daysAgo, ...p } of posts) {
    await prisma.post.create({
      data: { ...p, authorId: nathalieUser?.id, publishedAt: addDays(today, -daysAgo) },
    });
  }

  const gallery = [
    { url: img('1633681926022-84c23e8cb2d6'), caption: "L'espace coiffure, baigné de lumière naturelle" },
    { url: img('1560750588-73207b1ef5b8'), caption: 'Le salon de repos et sa verrière' },
    { url: img('1600948836101-f9ffda59d250'), caption: 'Nos postes de coiffage' },
    { url: img('1540555700478-4be289fbecef'), caption: 'Notre gamme de soins, formulée en Suisse' },
    { url: img('1519014816548-bf5fe059798b'), caption: "L'atelier onglerie" },
    { url: img('1515377905703-c4788e51af15'), caption: 'Sérums et actifs sur-mesure' },
  ];
  for (const [i, g] of gallery.entries()) {
    await prisma.galleryImage.create({ data: { ...g, position: i } });
  }

  const offers = [
    { title: 'Bienvenue chez ME TIME', description: "-20% sur votre première prestation, toutes catégories confondues. Offert à l'inscription dans l'application.", code: 'BIENVENUE20', discountPct: 20, imageUrl: img('1540555700478-4be289fbecef'), months: 12 },
    { title: 'Votre mois d\'anniversaire', description: 'Une Restructuration Sourcils offerte pendant tout le mois de votre anniversaire. Sur présentation de votre profil.', code: 'ANNIVERSAIRE', imageUrl: img('1512290923902-8a9f81dc236c'), months: 12 },
    { title: 'Rituel Duo à deux', description: '-15% sur le Rituel Duo du mardi au jeudi. Parfait pour une amie, une mère, une sœur.', code: 'DUO15', discountPct: 15, imageUrl: img('1600334089648-b0d9d3028eb2'), months: 3 },
    { title: 'Récompense Fidélité', description: '10% de remise dès 200 points cumulés. Vos points s\'accumulent automatiquement à chaque réservation.', code: 'FIDELE10', discountPct: 10, pointsCost: 200, imageUrl: img('1631730486572-226d1f595b68'), months: 12 },
  ];
  for (const { months, ...o } of offers) {
    await prisma.offer.create({
      data: { ...o, validUntil: addDays(today, months * 30) },
    });
  }

  const counts = {
    prestations: await prisma.service.count(),
    praticiennes: await prisma.staff.count(),
    clientes: await prisma.user.count({ where: { role: 'CLIENT' } }),
    reservations: await prisma.booking.count(),
  };
  console.log('\n✓ Base ME TIME prête', counts);
  console.log('  Cliente : sophie@demo.ch / demo1234');
  console.log('  Institut: nathalie@metime.ch / demo1234\n');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
