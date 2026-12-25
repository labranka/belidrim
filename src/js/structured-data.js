import { languages, prefix } from './languages.js';
import { site } from './site.config.js';
import { photos } from '../../scripts/gallery.mjs';
const ORIGIN = site.siteUrl;

// ---- Static JSON-LD @graph --------------------------------------------------
// Kraljevo is the head office. Customers specify both ends of each route.
const serviceAreas = copy =>
  ['rs', 'kosovo', 'me', 'ba', 'al', 'mk', 'bg'].map(code => ({
    '@type': 'Place',
    name: copy['areas.' + code],
  }));
const localBusiness = {
  '@type': 'LocalBusiness',
  '@id': `${ORIGIN}/#localbusiness`,
  name: site.companyName,
  alternateName: ['Бели Дрим', site.companyLegal],
  legalName: site.companyLegal,
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/src/img/icon-512.png`,
  image: `${ORIGIN}/src/img/bd7.jpg`,
  telephone: site.phoneDisplay,
  email: site.email,
  taxID: site.pib,
  foundingDate: site.foundingYear,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'IV Crnogorska 30g',
    addressLocality: 'Kraljevo',
    addressRegion: 'Raški okrug',
    postalCode: '36000',
    addressCountry: 'RS',
  },
  hasMap: 'https://maps.google.com/maps?q=' + encodeURIComponent(site.mapQuery),
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00',
    closes: '20:00',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: site.phoneHref,
    contactType: 'customer service',
    availableLanguage: ['Serbian', 'English'],
  },
};

const website = {
  '@type': 'WebSite',
  '@id': `${ORIGIN}/#website`,
  url: `${ORIGIN}/`,
  name: site.companyName,
  alternateName: ['Бели Дрим', site.companyLegal],
  inLanguage: Object.values(languages).map(lang => lang[2]),
  publisher: { '@id': `${ORIGIN}/#localbusiness` },
};

export function jsonLd({ crumb, title, desc }, lang, copy) {
  const base = ORIGIN + prefix(lang);
  const areas = serviceAreas(copy);
  const page = crumb?.path;
  const url = base + (page || '/');
  const types = {
    '/about-us': 'AboutPage',
    '/kontakt': 'ContactPage',
    '/gallery': 'ImageGallery',
  };
  const doc = {
    '@type': types[page] || 'WebPage',
    '@id': url + (page === '/gallery' ? '#fleet' : '#webpage'),
    url,
    name: title,
    description: desc,
    inLanguage: languages[lang][2],
    isPartOf: { '@id': website['@id'] },
    about: { '@id': localBusiness['@id'] },
  };
  const graph = [{ ...localBusiness, areaServed: areas }, website, doc];
  // A pickup guide describes its own origin only on that guide's URL.
  const services =
    page === '/prevoz-robe-iz-albanije'
      ? [[page, 'al.title']]
      : [
          ['/redovne-ture', 'business.title'],
          ['/prevoz-paleta', 'pallets.title'],
          ['/prevoz-paleta#ceo-kamion', 'pallets.full'],
        ];
  for (const [path, key] of services) {
    if (page && page !== '/transport-robe' && path.split('#')[0] !== page)
      continue;
    graph.push({
      '@type': 'Service',
      '@id': ORIGIN + path + (path.includes('#') ? '' : '#service'),
      name: copy[key],
      serviceType: copy['guide.title'],
      ...(key === 'al.title'
        ? {
            description: copy['al.intro'],
            areaServed: { '@type': 'Country', name: copy['areas.al'] },
          }
        : { areaServed: areas }),
      provider: { '@id': localBusiness['@id'] },
      url: base + path,
    });
  }
  if (!crumb || page === '/transport-robe') {
    for (const [id, name] of [
      ['srbija', copy['services.card1.title']],
      ['region', copy['services.card2.title']],
    ]) {
      graph.push({
        '@type': 'Service',
        '@id': `${ORIGIN}/transport-robe#${id}`,
        name,
        serviceType: copy['guide.title'],
        ...(id === 'region' && { description: copy['areas.pickup'] }),
        areaServed: id === 'srbija' ? copy['areas.rs'] : areas,
        provider: { '@id': localBusiness['@id'] },
        url: `${base}/transport-robe#${id}`,
      });
    }
  }
  if (page === '/gallery') {
    doc.image = photos.map(({ file, id, width, height }) => ({
      '@type': 'ImageObject',
      contentUrl: ORIGIN + '/src/img/' + file + '.jpg',
      caption: copy['gallery.alt' + id],
      width,
      height,
    }));
  }
  if (crumb) {
    doc.breadcrumb = { '@id': url + '#breadcrumb' };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': doc.breadcrumb['@id'],
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: copy['nav.home'],
          item: `${base}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: crumb.name,
          item: `${base}${crumb.path}`,
        },
      ],
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}
