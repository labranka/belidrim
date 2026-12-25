import hr from './locales/hr.js';
import sl from './locales/sl.js';
import sq from './locales/sq.js';
import de from './locales/de.js';
import fr from './locales/fr.js';
import it from './locales/it.js';
import es from './locales/es.js';
import mk from './locales/mk.js';
import { routes } from './locales/routes.js';
import { cyrillic } from './serbian.js';
import { site } from './site.config.js';

// The build renders each language into its own static HTML and dictionary.
// Only Serbian copy is transliterated. User input stays in the original script.
export const translations = {
  sr: {
    'nav.business': 'Za firme',
    'areas.title': 'Gde vozimo',
    'areas.list':
      'Srbija, Kosovo, Crna Gora, Bosna i Hercegovina, Albanija, Severna Makedonija, Bugarska i druge lokacije po dogovoru.',
    'areas.other': 'Druge lokacije po dogovoru.',
    'areas.hint':
      'U upitu navedite mesta utovara i istovara sa poštanskim brojevima. Ako vam treba i prevoz u povratku, dodajte šta preuzimamo i kada je roba spremna.',
    'areas.rs': 'Srbija',
    'areas.kosovo': 'Kosovo',
    'areas.me': 'Crna Gora',
    'areas.ba': 'Bosna i Hercegovina',
    'areas.al': 'Albanija',
    'areas.mk': 'Severna Makedonija',
    'areas.bg': 'Bugarska',
    'areas.action': 'Proverite relaciju',
    'business.short': 'Redovne ture',
    'business.hint': 'Plan utovara za firme',
    'business.title': 'Redovan prevoz robe za firme',
    'business.intro':
      'Šaljete robu svake nedelje? Dogovorite prevoz između fabrike, magacina i kupaca direktno sa našim timom.',
    'business.plan': 'Plan utovara',
    'business.next': 'Nastavite na upit',
    'business.note':
      'Unesite željene termine. Javićemo vam se da potvrdimo raspoloživost vozila i cenu.',
    'business.steps': 'Kako ugovaramo redovne ture',
    'business.step1': 'Pošaljite plan isporuka',
    'business.detail1':
      'Navedite mesta utovara i istovara, koliko često šaljete robu i koliko prostora obično zauzima. Ako se količina menja, korisno je da znamo najmanji i najveći broj paleta.',
    'business.step2': 'Proveravamo vozilo i cenu',
    'business.detail2':
      'Usklađujemo termin sa radnim vremenom magacina. Na cenu utiču i dodatna mesta istovara, vreme čekanja i zahtevi za utovar.',
    'business.step3': 'Potvrđujemo termine',
    'business.detail3':
      'Dogovaramo koji dani ostaju stalni, koliko ranije javljate tačnu količinu robe i kome se obraćate ako se termin promeni.',
    'business.faq': 'Dogovor o saradnji',
    'business.q1': 'Da li možemo prvo da dogovorimo jednu turu?',
    'business.a1':
      'Da. Izaberite jednokratni prevoz i u napomeni navedite koliko često planirate naredne isporuke. Raspored možemo usaglasiti posle prve vožnje.',
    'business.q2': 'Šta ako se datumi menjaju svake nedelje?',
    'business.a2':
      'Izaberite opciju „Po dogovoru” i navedite okviran broj utovara mesečno. Ako znate do kada kupac prima robu, navedite i taj rok.',
    'business.q3': 'Možemo li da planiramo i povratni teret?',
    'business.a3':
      'U napomeni navedite mesto preuzimanja, vrstu robe i termin za povratak. Proverićemo da li oba smera mogu da se uklope u istu vožnju.',
    'business.link': 'Isplanirajte redovne ture',
    'business.save': 'Sačuvajte kontakt za sledeću turu',
    'plan.frequency': 'Učestalost prevoza',
    'plan.choose': 'Izaberite po želji',
    'plan.once': 'Jednokratno',
    'plan.weekly': 'Jednom nedeljno',
    'plan.several': 'Više puta nedeljno',
    'plan.daily': 'Svakog dana',
    'plan.monthly': 'Jednom mesečno',
    'plan.flexible': 'Po dogovoru',
    'plan.start': 'Počev od datuma',
    'plan.first': 'Prvi utovar',
    'plan.days': 'Željeni dani utovara',
    'plan.preview': 'Predlog za prve četiri nedelje',
    'plan.pick': 'Izaberite dane da vidite predlog termina.',
    'plan.dateHint':
      'Izaberite datum za pregled termina ili ga ostavite praznog ako još nije poznat.',
    'plan.company': 'Firma (po izboru)',
    'plan.contact':
      'Ostavite telefon ili adresu e-pošte da bismo mogli da vam odgovorimo.',
    'plan.cargo': 'Roba, broj paleta i masa po turi',
    'pallets.space': 'Utovarni metri',
    'plan.quote': 'Ponuda za redovne ture',
    'plan.call': 'Pozovite nas',
    'plan.confirm':
      'Slanjem upita tražite ponudu. Termin važi tek kad ga zajedno potvrdimo.',
    'plan.sent':
      'Hvala! Primili smo upit. Javićemo vam se radi dogovora o ceni i terminu.',
    'pallets.short': 'Prevoz paleta',
    'pallets.title': 'Prevoz paletirane robe',
    'pallets.intro':
      'Koliko prostora zauzima vaša pošiljka? Proverite mere, izračunajte ukupnu masu i pošaljite nam obračun za ponudu.',
    'pallets.calc': 'Izračunajte prostor',
    'pallets.example': 'Primeri za evro palete',
    'pallets.explain':
      'Svaka paleta u ovim primerima meri 120 × 80 × 150 cm i ima 300 kg sa robom. Računamo jedan sloj bez slaganja u visinu. Otvorite primer i prilagodite ga svojoj pošiljci.',
    'pallets.count': 'Broj paleta',
    'pallets.edit': 'Prilagodite',
    'pallets.load': 'Palete ili ceo kamion?',
    'pallets.loadText':
      'Ako šaljete nekoliko paleta, navedite mere svake grupe, bruto masu i da li roba sme da se slaže u visinu. Za dužu ili širu robu merite do najisturenijeg dela ambalaže.',
    'pallets.full': 'Kompletan utovar kamiona',
    'pallets.fullText':
      'Ako vam je potrebno celo vozilo samo za vašu robu, naglasite to u upitu. Navedite da li se utovara sa strane ili otpozadi, postoji li rampa i koliko je mesta za istovar. Proveravamo dimenzije i nosivost pre potvrde.',
    'pallets.price': 'Šta utiče na cenu prevoza paleta?',
    'pallets.priceText':
      'Četiri palete mogu zauzeti isti prostor, a zahtevati različita vozila zbog mase ili prilaza magacinu. Za ponudu su važni i relacija, termini prijema i broj adresa.',
    'pallets.ask': 'Zatražite ponudu za prevoz',
    'nav.home': 'Početna',
    'nav.about': 'O nama',
    'nav.gallery': 'Vozni park',
    'nav.careers': 'Zaposlenje',
    'nav.contact': 'Kontakt',
    'nav.menu': 'Meni',
    'nav.transport': 'Usluge',
    'nav.tools': 'Alati',

    'lang.title': 'Izaberite jezik',
    'lang.toggleLabel': 'Izaberite pismo ili jezik',

    'a11y.skip': 'Pređi na sadržaj',
    'a11y.gallery': 'Galerija vozila',

    'notFound.title': 'Stranica nije pronađena',
    'notFound.text':
      'Žao nam je, tražena stranica ne postoji ili je premeštena.',
    'notFound.back': 'Nazad na početnu',

    'hero.subtitle':
      'Jedna tura ili redovne ture u Srbiji i regionu. Mesta utovara i istovara birate vi.',
    'hero.ctaPrimary': 'Zatražite ponudu',
    'hero.eyebrow': 'Domaći i međunarodni transport',
    'hero.title': 'Prevoz robe',
    'hero.accent': 'za firme',
    'hero.more': 'Istražite usluge',
    'hero.truckAlt':
      'Plavi kamion firme Beli Drim na planinskom putu pred zalazak sunca',

    'stats.years': 'godina iskustva',
    'stats.trucks': 'vozila u floti',
    'stats.areas': 'područja prevoza',

    'home.aboutEyebrow': 'Beli Drim',
    'home.aboutTitle': 'Porodična firma od 2014.',
    'home.aboutText':
      'Za svaku pošiljku biramo odgovarajuće vozilo iz našeg voznog parka. Termine utovara i istovara dogovaramo direktno sa vama.',
    'home.aboutLink': 'Pročitajte našu priču',
    'home.fleetAlt': 'Kamioni na parkingu firme Beli Drim',

    'services.eyebrow': 'Usluge',
    'services.title': 'Kuda šaljete robu?',
    'services.card1.title': 'Prevoz robe u Srbiji',
    'services.card1.text':
      'Robu preuzimamo u bilo kom mestu u Srbiji. Termine utovara i isporuke usklađujemo sa radnim vremenom vaših magacina.',
    'services.card2.title': 'Međunarodni transport',
    'services.card2.text':
      'Za prevoz preko granice pošaljite mesta utovara i istovara sa poštanskim brojevima i željeni rok isporuke.',
    'services.card3.title': 'Naš vozni park',
    'services.card3.text':
      'Pogledajte kamione i prikolice kojima prevozimo robu u Srbiji i regionu.',
    'services.guide': 'Vodič za pripremu pošiljke',

    'guide.title': 'Drumski transport robe u Srbiji i regionu',
    'guide.intro':
      'Robu preuzimamo na adresi koju navedete. Za ponudu nam pošaljite mesta utovara i istovara, željeni termin i podatke o teretu.',
    'guide.domestic':
      'Za prevoz između dva magacina navedite adrese, radno vreme i kontakt na oba mesta. Ako je prilaz uzak ili na istovaru nema rampe, napišite to u upitu da bismo proverili koje vozilo može da priđe.',
    'guide.domestic2':
      'U upitu, na primer, možete navesti da šaljete četiri palete dimenzija 120 × 80 × 150 cm, ukupne mase 1.200 kg zajedno sa robom i ambalažom.',
    'guide.abroad':
      'Unesite adrese utovara i istovara sa poštanskim brojevima. Navedite da li je roba spremna za polazak i da li već imate dogovor sa špediterom. Ako znate gde se roba carini, dodajte i taj podatak.',
    'guide.abroad2':
      'Pre potvrde proveravamo da li vozilo može da stigne na utovar u traženom terminu. Za isporuku sa fiksnim rokom navedite i najkasniji termin prijema robe.',
    'guide.domesticCta': 'Ponuda za domaći prevoz',
    'guide.abroadCta': 'Ponuda za međunarodni prevoz',
    'guide.faq': 'Česta pitanja o prevozu robe',
    'guide.q1': 'Od čega zavisi cena transporta?',
    'guide.a1':
      'Najvažniji su relacija, masa i prostor koji roba zauzima. Na cenu mogu uticati i dodatna mesta istovara, čekanje i posebni zahtevi za termin. Pošaljite sve adrese ako roba ide na više mesta.',
    'guide.q2': 'Kako da izmerim robu na paleti?',
    'guide.a2':
      'Izmerite najveću dužinu i širinu zajedno sa ambalažom, čak i ako roba prelazi ivice palete. Visinu merite od poda do najviše tačke. U masu uključite i samu paletu.',
    'guide.q3': 'Mogu li da tražim ponudu za redovne ture?',
    'guide.a3':
      'Da. Upišite relaciju, koliko puta nedeljno ili mesečno šaljete robu i uobičajenu količinu po turi. Navedite i da li se roba preuzima uvek istog dana.',
    'guide.q4': 'Šta ako još ne znam tačan datum utovara?',
    'guide.a4':
      'Ostavite polje za datum prazno i u poruci navedite okvirni period. Konačni termin usaglašavamo sa vama pre polaska.',

    'cta.title': 'Potreban vam je prevoz robe?',
    'cta.text':
      'Pošaljite relaciju, datum utovara i podatke o robi. Javićemo vam se da dogovorimo detalje.',
    'cta.button': 'Zatražite ponudu',

    'about.eyebrow': 'O nama',
    'about.title': 'Beli Drim',
    'about.p1':
      'Beli Drim je porodična transportna firma sa sedištem u Kraljevu. Od 2014. godine preuzimamo i isporučujemo robu širom Srbije i regiona.',
    'about.p2':
      'Naš vozni park čini najmanje deset vozila. Pre polaska proveravamo dimenzije i masu tereta, pristup magacinu i termine utovara i istovara. Tako biramo vozilo za svaku pošiljku.',
    'about.p3':
      'Kad prevozite robu na istoj relaciji više puta, recite nam koliko često imate utovar i da li se količina menja. To nam pomaže da isplaniramo naredne vožnje.',
    'about.valuesTitle': 'Kako radimo',
    'about.value1.title': 'Provera pre polaska',
    'about.value1.text':
      'Proveravamo mere i masu tereta, kao i pristup magacinu.',
    'about.value2.title': 'Dogovoreni termini',
    'about.value2.text':
      'Utovar i istovar planiramo u vreme koje dogovorimo sa vama.',
    'about.value3.title': 'Sopstveni vozni park',
    'about.value3.text':
      'Imamo najmanje deset vozila i biramo ono koje odgovara vašoj pošiljci.',
    'about.value4.title': 'Direktan kontakt',
    'about.value4.text':
      'O relaciji i uslovima prevoza razgovarate direktno sa našim timom.',

    'gallery.eyebrow': 'Galerija',
    'gallery.title': 'Naš vozni park',
    'gallery.intro':
      'Kamioni, prikolice i dostavna vozila firme Beli Drim na okupu i na putu.',
    'gallery.prev': 'Prethodna slika',
    'gallery.next': 'Sledeća slika',
    'gallery.photo': 'Slika',
    'gallery.play': 'Pokreni prikaz slika',
    'gallery.pause': 'Zaustavi prikaz slika',
    'gallery.role': 'Galerija slika',
    'gallery.alt1': 'Pogled iz kabine kamiona',
    'gallery.alt2': 'Plavi i beli kamion firme Beli Drim',
    'gallery.alt3': 'Između dve prikolice sa natpisom Beli Drim',
    'gallery.alt4': 'Beli kamion sa plavom prikolicom',
    'gallery.alt5': 'Dva kamiona na parkingu',
    'gallery.alt6': 'Beli kamion iz voznog parka',
    'gallery.alt7': 'Kamioni na parkingu pred polazak',
    'gallery.alt8': 'Kamioni i kombi firme Beli Drim pred zalazak sunca',
    'gallery.alt9': 'Crveni kombi za dostavu',
    'gallery.alt10': 'Dva kamiona pored polja pred oluju',
    'gallery.alt11': 'Pogled na zadnja vrata prikolice Beli Drim',

    'careers.eyebrow': 'Zaposlenje',
    'careers.title': 'Posao za vozače C i CE kategorije',
    'careers.intro':
      'Imate iskustva u prevozu robe? Upoznajte naše otvorene pozicije.',
    'careers.seoText':
      'Vozite na domaćim i međunarodnim relacijama. Nudimo redovna primanja i rad u porodičnoj firmi.',
    'careers.openTitle': 'Otvorene pozicije',
    'careers.role1': 'Vozač kamiona (kategorije C/CE)',
    'careers.role2': 'Vozač u domaćem transportu',
    'careers.role3': 'Vozač u međunarodnom transportu',
    'careers.formTitle': 'Prijavite se',
    'careers.formNote':
      'Popunite formu i javićemo vam se u najkraćem mogućem roku.',

    'contact.eyebrow': 'Kontakt',
    'contact.title': 'Kontakt i ponuda za prevoz',
    'contact.intro':
      'Za ponudu nam pošaljite mesta utovara i istovara, željeni datum i podatke o robi.',
    'contact.phoneLabel': 'Telefon',
    'contact.emailLabel': 'E-pošta',
    'contact.addressLabel': 'Sedište firme',
    'contact.hoursLabel': 'Radno vreme',
    'contact.hoursValue': 'Radnim danima od 8 do 20 časova',
    'contact.formTitle': 'Pošaljite upit',
    'contact.map': 'Mapa sedišta firme Beli Drim',

    'form.name': 'Ime i prezime',
    'form.email': 'Adresa e-pošte',
    'form.phone': 'Broj telefona',
    'form.position': 'Pozicija za koju se prijavljujete',
    'form.message': 'Poruka',
    'form.send': 'Pošalji',
    'form.sending': 'Slanje…',
    'form.success': 'Hvala! Vaša poruka je uspešno poslata.',
    'form.error': 'Došlo je do greške. Pokušajte ponovo ili nas pozovite.',
    'form.route': 'Relacija i termini',
    'form.origin': 'Lokacija utovara',
    'form.destination': 'Lokacija istovara',
    'form.date': 'Datum utovara',
    'form.goods': 'Vrsta robe',
    'form.remove': 'Ukloni obračun',
    'form.note': 'Opišite pošiljku ili postavite pitanje',
    'form.details': 'Dodatne napomene (po izboru)',
    'form.submit': 'Pošalji upit',
    'form.optional': 'Po izboru',

    'tools.label': 'Alati za prevoz',
    'tools.cargo': 'Kalkulator tereta',
    'tools.currency': 'Konvertor valuta',
    'tools.cargoHint': 'Zapremina, masa i utovarni metri',
    'tools.currencyHint': 'Srednji kurs dinara',
    'tools.guide': 'Vodič za slanje robe',
    'tools.guideHint': 'Kako da pripremite upit za ponudu',

    'cargo.intro':
      'Kombinujte palete i pakete različitih dimenzija. Izračunajte utovarne metre, zapreminu i masu cele pošiljke.',
    'cargo.dimensions': 'Podaci o teretu',
    'cargo.preset': 'Osnova palete',
    'cargo.custom': 'Druge mere',
    'cargo.units': 'Broj komada',
    'cargo.weight': 'Masa po komadu (kg)',
    'cargo.length': 'Dužina (cm)',
    'cargo.width': 'Širina (cm)',
    'cargo.height': 'Visina (cm)',
    'cargo.example':
      'Uključite paletu i ambalažu u mere i masu. Za različite pakete dodajte grupu.',
    'cargo.floor': 'Udeo površine poda',
    'cargo.copy': 'Kopiraj',
    'cargo.copied': 'Kopirano',
    'cargo.total': 'Ukupno za pošiljku',
    'cargo.volume': 'Zapremina',
    'cargo.mass': 'Bruto masa',
    'cargo.ldm': 'Utovarni metri',
    'cargo.send': 'Dodaj u upit za ponudu',
    'cargo.invalid':
      'Proverite označena polja. Unesite pozitivne brojeve, a za količinu ceo broj.',
    'cargo.note':
      'Procena prostora na podu bez slaganja u visinu. Raspored robe u vozilu proveravamo za svaku pošiljku.',
    'cargo.explain': 'Kako se računaju utovarni metri (LDM)?',
    'cargo.formula':
      'Površinu osnove tereta u kvadratnim metrima podelite sa obračunskom širinom od 2,4 m. Jedna evro paleta od 120 × 80 cm tako zauzima 0,4 LDM. Visina utiče na zapreminu, a ne menja površinu osnove.',
    'cargo.sample': 'Primer za četiri palete',
    'cargo.sampleText':
      'Četiri palete od 120 × 80 × 150 cm, svaka teška 300 kg, zajedno imaju 5,76 m³ i 1.200 kg. Bez slaganja zauzimaju 1,6 utovarnih metara.',
    'cargo.reset': 'Vrati primer',

    'fx.intro':
      'Preračunajte prevoz, putarine i druge troškove po srednjem kursu dinara ili unesite ugovoreni kurs.',
    'fx.amount': 'Iznos',
    'fx.from': 'Iz valute',
    'fx.to': 'U valutu',
    'fx.swap': 'Zameni valute',
    'fx.result': 'Preračunati iznos',
    'fx.loading': 'Učitavamo kursnu listu…',
    'fx.wait':
      'Kursna lista nije dostupna. Unesite kurs ručno ili pokušajte ponovo.',
    'fx.manual': 'Koristi ugovoreni kurs',
    'fx.source': 'Srednji kurs NBS',
    'fx.manualSource': 'Ručni unos',
    'fx.retry': 'Učitaj kursnu listu',
    'fx.invalid': 'Unesite ispravan iznos i kurs veći od nule.',
    'fx.about': 'Kako se preračunavaju troškovi?',
    'fx.text':
      'Za konverziju iz evra u dinare iznos se množi srednjim kursom evra. Iznose u dve strane valute preračunavamo preko dinara. Možete i da unesete kurs koji ste dogovorili sa partnerom.',
    'fx.note':
      'Preračun je informativan. Bankarski kurs i provizije mogu promeniti konačan iznos.',
    'fx.data': 'Izvor kursne liste',
    'fx.equal': 'Izabrali ste istu valutu.',
    'fx.actions': 'Preračun troškova',

    'load.group': 'Grupa',
    'load.list': 'Grupe tereta',
    'load.add': 'Dodaj grupu',
    'load.remove': 'Ukloni grupu',
    'load.max': 'Do 8 grupa po obračunu.',
    'load.duplicate':
      'Nova grupa preuzima mere prethodne. Promenite ih po potrebi.',
    'load.edit': 'Izmeni podatke o teretu',
    'load.link': 'Kopiraj link',
    'load.print': 'Štampaj / PDF',
    'load.private': 'Link sadrži samo količine, mere i masu.',
    'load.printTitle': 'Pregled pošiljke',
    'load.view': 'Prikaz tereta',
    'load.top': 'Odozgo',
    'load.units': 'Ukupno komada',
    'load.shown': 'Na skici',
    'load.limited': 'Za više od 120 komada prikazujemo samo zbirne mere.',
    'load.large':
      'Na skici je samo deo tereta. Proverite raspored sa prevoznikom.',
    'load.detail':
      'Model poda je 13,6 × 2,4 m. Skica dopušta okretanje, bez razmaka i slaganja u visinu. Prevoznik proverava stvarni raspored, visinu i nosivost.',
    'load.warn': 'Podaci iz linka su nepotpuni. Proverite sve mere pre slanja.',
    'load.chart': 'Mere po komadu',
    'load.q': 'Šta ako šaljem različite palete?',
    'load.a':
      'Svaku kombinaciju mera i mase unesite kao posebnu grupu. Na primer, četiri evro palete i dve palete od 120 × 100 cm zajedno zauzimaju 2,6 LDM.',
    'load.try': 'Otvori primer sa dve vrste paleta',
    'load.source': 'Dimenzije standardnih paleta',
    'preview.title': 'Koliko mesta zauzimaju vaše palete?',
    'preview.label': 'Prostor za robu',
    'preview.unit': 'Broj evro paleta',
    'preview.minus': 'Jedna paleta manje',
    'preview.plus': 'Dodaj jednu paletu',
    'preview.sample':
      'Evro palete od 120 × 80 cm u jednom sloju. U kalkulatoru podesite masu i visinu i dodajte druge veličine.',
    'preview.link': 'Unesite mere i masu',
    'preview.surface': 'poda od 13,6 × 2,4 m',
    'preview.depth': 'utovarnih metara',
    'preview.note': 'Primer rasporeda',

    'tools.trip': 'Troškovi ture',
    'tools.tripHint': 'Gorivo, putarine i cena po km',
    'trip.title': 'Kalkulator troškova ture',
    'trip.intro':
      'Koliko košta svaki kilometar kada uračunate i praznu vožnju? Unesite svoje troškove i uporedite dve rute za isti kamion.',
    'trip.vehicle': 'Vozilo i gorivo',
    'trip.currency': 'Valuta unosa',
    'trip.example':
      'Brojevi u poljima su primer. Unesite svoje cene u izabranoj valuti.',
    'trip.consumption': 'Potrošnja (l/100 km)',
    'trip.price': 'Cena litra',
    'trip.loaded': 'Sa teretom (km)',
    'trip.empty': 'Bez tereta (km)',
    'trip.tolls': 'Putarine',
    'trip.other': 'Ostali troškovi',
    'trip.first': 'Ruta A',
    'trip.second': 'Ruta B',
    'trip.compare': 'Uporedi sa drugom rutom',
    'trip.value': 'Trošak ture',
    'trip.fuel': 'Gorivo',
    'trip.details': 'Troškovi po stavkama',
    'trip.perKm': 'Po pređenom km',
    'trip.perLoadedKm': 'Po km sa teretom',
    'trip.saveA': 'Manji trošak na ruti A',
    'trip.saveB': 'Manji trošak na ruti B',
    'trip.same': 'Isti trošak na obe rute',
    'trip.invalid':
      'Proverite označena polja. Unesite kilometre sa teretom, potrošnju i cenu litra veće od nule. Za ostale stavke možete uneti nulu.',
    'trip.change':
      'Svaka valuta ima svoja polja. Za preračunavanje iznosa otvorite konvertor.',
    'trip.note':
      'Računamo samo unete troškove. Za cenu usluge pošaljite upit prevozniku.',
    'trip.convert': 'Preračunaj iznos',
    'trip.links': 'Proverite pre polaska',
    'trip.source':
      'Podaci se menjaju. Otvorite izvor za trenutno stanje na planiranoj relaciji.',
    'trip.road': 'Radovi i obustave',
    'trip.border': 'Granični prelazi',
    'trip.tollLink': 'Cena putarine',
    'trip.provider': 'Putevi Srbije',
    'trip.formula': 'Kako se računa trošak po kilometru?',
    'trip.math':
      'Saberite kilometre sa teretom i bez njega. Ukupnu dužinu puta pomnožite sa potrošnjom na 100 km i podelite sa 100. Tako dobijate broj litara za celu turu.',
    'trip.math2':
      'Na primer, 400 km sa teretom i 100 km prazne vožnje pri potrošnji od 30 l/100 km daju 150 l. Ako je litar 200 RSD, gorivo košta 30.000 RSD. Sa 5.000 RSD putarine to je 70 RSD po pređenom kilometru ili 87,50 RSD po kilometru sa teretom.',
    'trip.additional':
      'U ostale troškove unesite iznose koje želite da uključite, recimo parking i čekanje. Za povratak dodajte kilometre i putarine u oba smera.',

    'tools.labels': 'Etikete',
    'labels.title': 'Etikete za palete i pakete',
    'labels.intro':
      'Unesite odredište jednom. Svaki komad dobija svoj redni broj, a na jedan list A4 staju četiri etikete.',
    'labels.start': 'Napravi etikete',
    'labels.fields': 'Podaci za etiketu',
    'labels.code': 'Oznaka pošiljke',
    'labels.units': 'Broj komada',
    'labels.receiver': 'Primalac',
    'labels.city': 'Mesto isporuke',
    'labels.address': 'Adresa i poštanski broj',
    'labels.sender': 'Pošiljalac',
    'labels.note': 'Napomena za prijem',
    'labels.serial': 'Komad',
    'labels.range': 'Koje etikete štampate?',
    'labels.from': 'Od broja',
    'labels.to': 'Do broja',
    'labels.valid': 'Unesite ceo broj od 1 do 999.999.',
    'labels.error':
      'Proverite raspon. Izaberite do 100 uzastopnih brojeva iz ove pošiljke.',
    'labels.clear': 'Obriši unose',
    'labels.privacy':
      'Podatke za etikete obrađujemo u ovom prozoru. Obrišite ih kad završite na deljenom uređaju.',
    'labels.prev': 'Prethodna etiketa',
    'labels.next': 'Sledeća etiketa',
    'labels.batch': 'Sledeća serija',
    'labels.preview': 'Pregled etikete',
    'labels.export': 'Štampaj etikete / PDF',
    'labels.printed': 'Za štampu',
    'labels.sheets': 'Broj listova A4',
    'labels.help': 'Kako da označim celu pošiljku?',
    'labels.how':
      'Unesite primaoca i mesto isporuke. Ostala polja popunite po potrebi. Izaberite A4, uspravan format i isključite zaglavlja i podnožja u prozoru za štampu. Za čuvanje izaberite PDF kao odredište.',
    'labels.repeat':
      'Za ponovnu štampu jedne etikete unesite isti broj u oba polja za raspon. Za veću pošiljku štampajte u serijama do 100 komada.',
    'labels.link': 'Unesi mere u kalkulatoru tereta',
    'labels.fromCargo':
      'Brojevi, mere i masa preuzeti su iz obračuna tereta. Redosled prati grupe iz kalkulatora.',
    'labels.limit':
      'Etikete koristite za interno označavanje. Za posebne oznake proverite zahteve primaoca i prevoznika.',
    'labels.noPrint':
      'Pre štampe unesite primaoca, mesto i odgovarajući raspon etiketa.',
    'labels.other': 'Napravi etikete bez obračuna',
    'labels.overview': 'Kako da dodam mere i masu?',
    'labels.attach':
      'Odaberite dimenzije i broj komada u kalkulatoru tereta. Klikom na „Napravi etikete“ svaka grupa dobija svoje mere i masu po komadu.',

    'contact.save': 'Sačuvaj kontakt',
    'contact.company': 'Podaci za poslovne partnere',
    'contact.copy': 'Kopiraj podatke firme',
    'contact.directions': 'Otvori lokaciju',
    'contact.copyQuote': 'Kopiraj upit',
    'contact.quote': 'Upit za prevoz robe',
    'contact.check': 'Proverite masu i mere pre slanja.',
    'contact.phoneOptional': 'Broj telefona (po izboru)',
    'contact.remove': 'Obriši nacrt',
    'contact.pending':
      'Nismo dobili potvrdu slanja. Sačuvajte upit i pozovite nas da proverimo prijem.',
    'prep.title': 'Spremni za utovar?',
    'prep.intro':
      'Označite šta je dogovoreno i proverite šta još treba pripremiti.',
    'prep.border': 'Pošiljka prelazi granicu',
    'prep.reset': 'Počni iznova',
    'prep.checked': 'Provereno',
    'prep.done': 'Sve stavke su označene.',
    'prep.address':
      'Imam obe adrese, poštanske brojeve i kontakte u magacinima.',
    'prep.times': 'Znam termine preuzimanja i prijema robe.',
    'prep.goods': 'Imam broj komada, mere i bruto masu sa ambalažom.',
    'prep.access': 'Proverio sam prilaz kamionu i uslove utovara i istovara.',
    'prep.labels': 'Na svakom komadu su primalac i odredište.',
    'prep.broker':
      'Sa špediterom sam proverio mesto carinjenja i potrebnu dokumentaciju.',
    'prep.crossing':
      'Proverio sam sa prevoznikom granični prelaz i vreme za čekanje.',
    'prep.resources': 'Alati za pripremu',
    'prep.source': 'Putarine, radovi i granice',

    'tools.retry': 'Alat nije učitan. Pokušajte ponovo.',

    'net.title': 'Alati za put bez signala',
    'net.description':
      'Sačuvajte alate u ovom pregledaču dok imate vezu. Kasnije ih otvorite na istoj adresi. Za kurs uživo i slanje upita potreban je internet.',
    'net.saved':
      'Alati su sačuvani u ovom pregledaču. Možete ih koristiti sa ručno unetim kursom. Adrese i unosi iz obrazaca nisu deo sačuvane kopije.',
    'net.get': 'Sačuvaj alate',
    'net.refresh': 'Osveži kopiju',
    'net.delete': 'Ukloni kopiju',
    'net.busy': 'Čuvam alate u pregledaču…',
    'net.error': 'Čuvanje nije uspelo. Proverite vezu i prostor u pregledaču.',
    'net.removeError': 'Pregledač nije uklonio kopiju. Pokušajte ponovo.',
    'net.offline': 'Trenutno ste bez interneta.',
    'net.nosend':
      'Nema veze. Kopirajte upit ili ga pošaljite kada se veza vrati.',
    'net.missing': 'Ova stranica nije sačuvana za rad bez mreže.',
    'net.noSubmit': 'Povežite se na internet da pošaljete prijavu.',
    'net.size': 'Do 2 MB · samo na ovom uređaju',

    'load.jump': 'Pogledaj raspored',
    'trip.jump': 'Detalji troškova',

    'find.label': 'Pretraži sajt',
    'find.close': 'Zatvori pretragu',
    'find.example': 'Npr. 12 paleta ili kurs',
    'find.popular': 'Brze prečice',
    'find.results': 'Pronađeno',
    'find.empty':
      'Nema rezultata. Probajte kraći naziv ili nam pošaljite upit.',
    'find.pallet': 'Otvori primer u kalkulatoru tereta',
    'find.roads': 'Putarine, radovi i granice',
    'find.business': 'Podaci firme, PIB i matični broj',
    'find.packing': 'Brojevi, dimenzije i štampa na A4',

    'form.changed':
      'Prethodna poruka je poslata. Naknadne izmene su ostale u obrascu.',

    'sheet.button': 'Štampaj list za utovar',
    'sheet.note':
      'Na listu su samo relacija, datum, vrsta robe i obračun tereta.',
    'sheet.title': 'Radni list za utovar',
    'sheet.check': 'Pre polaska proverite',
    'sheet.gate': 'Prilaz i opremu za utovar',
    'sheet.slots': 'Termine i kontakte na obe adrese',
    'sheet.cargo': 'Broj komada, mere i oznake',
    'sheet.docs': 'Prateću dokumentaciju za robu',
    'sheet.notes': 'Beleške za vozača',
    'sheet.source':
      'Pregled podataka iz upita. Termin i prevoz potvrdite sa prevoznikom.',

    'fx.list': 'Isti iznos u drugim valutama',
    'fx.choose': 'Izaberite valutu za prikaz obračuna.',

    'contact.copyAddress': 'Kopiraj adresu',

    'fx.backup': 'Srednji kurs NBS preko servisa kurs.resenje.org',

    'tools.numberHint':
      'Hiljadu upišite kao 1000. Za decimale koristite zarez ili tačku.',

    'gallery.filter': 'Izaberite vrstu vozila',
    'gallery.all': 'Sve',
    'gallery.trucks': 'Kamioni',
    'gallery.trailers': 'Prikolice',
    'gallery.vans': 'Dostava',
    'gallery.zoom': 'Uvećaj fotografiju',
    'gallery.fit': 'Prikaži celu fotografiju',
    'gallery.close': 'Zatvori fotografiju',
    'gallery.start': 'Pokreni prikaz',
    'gallery.copy': 'Kopiraj link do fotografije',
    'gallery.nextStep': 'Koje vozilo odgovara vašem teretu?',
    'gallery.advice':
      'Pošaljite nam relaciju, mere i masu tereta. Predložićemo vozilo za vašu pošiljku i proveriti termin preuzimanja.',
    'gallery.thumbnails': 'Izaberi fotografiju',
    'gallery.count': 'Broj fotografija',

    'company.address': site.address,
    'company.legal': site.companyLegal,
    'company.tax': 'PIB',
    'company.id': 'MB',

    'footer.tagline': 'Pouzdan prevoz robe u Srbiji i regionu od 2014. godine.',
    'footer.quicklinks': 'Brzi linkovi',
    'footer.contactTitle': 'Kontakt',
    'footer.legalTitle': 'Podaci o firmi',
    'footer.followTitle': 'Pratite nas',
    'footer.rights': 'Sva prava zadržana.',
    'footer.madeBy': 'Izradila',
    'footer.top': 'Na vrh stranice',
    'footer.replay': 'Ponovi vožnju',
  },
  en: {
    'nav.business': 'Business',
    'areas.title': 'Where we operate',
    'areas.list':
      'Serbia, Kosovo, Montenegro, Bosnia and Herzegovina, Albania, North Macedonia, Bulgaria and other locations by arrangement.',
    'areas.other': 'Other locations by arrangement.',
    'areas.hint':
      'Include the town and postal code for both pickup and delivery. For a return load, tell us what needs collecting and when it will be ready.',
    'areas.rs': 'Serbia',
    'areas.kosovo': 'Kosovo',
    'areas.me': 'Montenegro',
    'areas.ba': 'Bosnia and Herzegovina',
    'areas.al': 'Albania',
    'areas.mk': 'North Macedonia',
    'areas.bg': 'Bulgaria',
    'areas.action': 'Check your route',
    'business.short': 'Regular freight',
    'business.hint': 'Plan recurring pickups',
    'business.title': 'Scheduled freight for businesses',
    'business.intro':
      'Shipping every week? Arrange transport between your factory, warehouses and customers directly with our team.',
    'business.plan': 'Pickup plan',
    'business.next': 'Continue to enquiry',
    'business.note':
      'Choose your preferred dates. We will contact you to confirm vehicle availability and pricing.',
    'business.steps': 'How we arrange regular transport',
    'business.step1': 'Send your delivery plan',
    'business.detail1':
      'Tell us both locations, how often you ship and how much space a typical load takes. If quantities vary, include the minimum and maximum pallet counts.',
    'business.step2': 'We check the vehicle and price',
    'business.detail2':
      'We plan around warehouse hours. Additional stops, waiting times and loading requirements can also affect the quote.',
    'business.step3': 'We confirm the schedule',
    'business.detail3':
      'Together we agree on regular pickup days, how much notice we need for final quantities and who to contact if a date changes.',
    'business.faq': 'Working together',
    'business.q1': 'Can we start with a single load?',
    'business.a1':
      'Yes. Choose a one-off pickup and tell us how often you expect to ship. We can agree on a schedule after the first trip.',
    'business.q2': 'What if our dates change every week?',
    'business.a2':
      'Select “By arrangement” and give us an approximate number of pickups per month. Include any delivery deadlines you already know.',
    'business.q3': 'Can we arrange a return load?',
    'business.a3':
      'Include the return pickup location, cargo and timing in your notes. We will check if we can combine both directions in a single trip.',
    'business.link': 'Plan regular pickups',
    'business.save': 'Save our contact for your next shipment',
    'plan.frequency': 'Pickup frequency',
    'plan.choose': 'Optional',
    'plan.once': 'One-off',
    'plan.weekly': 'Once a week',
    'plan.several': 'Several times a week',
    'plan.daily': 'Every day',
    'plan.monthly': 'Once a month',
    'plan.flexible': 'By arrangement',
    'plan.start': 'Starting on or after',
    'plan.first': 'First pickup',
    'plan.days': 'Preferred pickup days',
    'plan.preview': 'First four weeks of requested pickups',
    'plan.pick': 'Choose days to preview your schedule.',
    'plan.dateHint':
      'Choose a date to preview your schedule or leave it blank if you are still planning.',
    'plan.company': 'Company (optional)',
    'plan.contact': 'Leave a phone number or email address so we can reply.',
    'plan.cargo': 'Goods, pallet count and weight per load',
    'pallets.space': 'Loading metres',
    'plan.quote': 'Regular freight enquiry',
    'plan.call': 'Call us',
    'plan.confirm':
      'This is a request for a quote. Your pickup is booked once we confirm the date together.',
    'plan.sent':
      'Thank you! We received your enquiry and will contact you about the price and pickup date.',
    'pallets.short': 'Pallet transport',
    'pallets.title': 'Palletised freight transport',
    'pallets.intro':
      'How much space does your shipment need? Check the dimensions, calculate the total weight and include the figures in your quote request.',
    'pallets.calc': 'Calculate space',
    'pallets.example': 'Euro pallet examples',
    'pallets.explain':
      'Each sample pallet measures 120 × 80 × 150 cm and weighs 300 kg including goods. We assume a single layer without stacking. Open an example to adjust it to your shipment.',
    'pallets.count': 'Pallets',
    'pallets.edit': 'Adjust',
    'pallets.load': 'Pallets or a full truck?',
    'pallets.loadText':
      'For a few pallets, specify dimensions for each group, gross weight and whether they can be stacked. Include any packaging overhang in your measurements.',
    'pallets.full': 'Full truckload',
    'pallets.fullText':
      'Tell us if you need a vehicle dedicated to your shipment. Specify side or rear loading, dock availability and the number of delivery stops. We check dimensions and payload before confirming.',
    'pallets.price': 'What affects the price of pallet transport?',
    'pallets.priceText':
      'Four pallets can occupy the same space yet require different vehicles because of weight or warehouse access. The route, receiving hours and number of stops also affect pricing.',
    'pallets.ask': 'Request a freight quote',
    'nav.home': 'Home',
    'nav.about': 'About us',
    'nav.gallery': 'Fleet',
    'nav.careers': 'Careers',
    'nav.contact': 'Contact',
    'nav.menu': 'Menu',
    'nav.transport': 'Services',
    'nav.tools': 'Tools',

    'lang.title': 'Select language',
    'lang.toggleLabel': 'Choose script or language',

    'a11y.skip': 'Skip to content',
    'a11y.gallery': 'Vehicle gallery',

    'notFound.title': 'Page not found',
    'notFound.text':
      "Sorry, the page you're looking for doesn't exist or has moved.",
    'notFound.back': 'Back to home',

    'hero.subtitle':
      'One shipment or regular runs across Serbia and the region, between locations you choose.',
    'hero.ctaPrimary': 'Request a quote',
    'hero.eyebrow': 'Domestic and international transport',
    'hero.title': 'Road freight',
    'hero.accent': 'for businesses',
    'hero.more': 'Explore services',
    'hero.truckAlt': 'Blue Beli Drim truck on a mountain road at sunset',

    'stats.years': 'years of experience',
    'stats.trucks': 'vehicles in our fleet',
    'stats.areas': 'areas served',

    'home.aboutEyebrow': 'Beli Drim',
    'home.aboutTitle': 'Family-owned since 2014',
    'home.aboutText':
      'We match each shipment to a vehicle in our fleet and agree on pickup and delivery times directly with you.',
    'home.aboutLink': 'Read our story',
    'home.fleetAlt': 'Beli Drim trucks parked in the fleet yard',

    'services.eyebrow': 'Services',
    'services.title': 'Where is your freight going?',
    'services.card1.title': 'Freight in Serbia',
    'services.card1.text':
      'We can collect your goods anywhere in Serbia and schedule pickup and delivery around your warehouse hours.',
    'services.card2.title': 'International transport',
    'services.card2.text':
      'For cross-border shipments, send us the pickup and delivery towns, postal codes and your preferred delivery date.',
    'services.card3.title': 'Our fleet',
    'services.card3.text':
      'See the trucks and trailers we use to transport goods across Serbia and the region.',
    'services.guide': 'Shipping guide',

    'guide.title': 'Road freight across Serbia and the region',
    'guide.intro':
      'We collect your goods at the address you specify. For a quote, tell us the pickup and delivery locations, preferred dates and cargo details.',
    'guide.domestic':
      'For deliveries between warehouses, include the addresses, opening hours and a contact at each end. Mention narrow access roads or the absence of a loading dock so we can check vehicle access.',
    'guide.domestic2':
      'For example, you could specify four pallets measuring 120 × 80 × 150 cm each, weighing 1,200 kg in total including goods and packaging.',
    'guide.abroad':
      'Include pickup and delivery addresses with postal codes. Tell us when the goods are ready and whether a freight forwarder is already involved. Include the customs location if known.',
    'guide.abroad2':
      'We check vehicle availability for your requested pickup time. If delivery has a firm deadline, include the latest time the recipient can accept the goods.',
    'guide.domesticCta': 'Domestic freight quote',
    'guide.abroadCta': 'International freight quote',
    'guide.faq': 'Freight questions',
    'guide.q1': 'What determines the price of transport?',
    'guide.a1':
      'The route, weight and space required are key. Extra stops, waiting times and fixed time slots can also affect the price. Include all addresses if you need more than one delivery.',
    'guide.q2': 'How should I measure a loaded pallet?',
    'guide.a2':
      'Measure the maximum length and width including any wrapping or overhang. Measure the height from the floor to the highest point. Include the pallet in the weight.',
    'guide.q3': 'Can I request a quote for regular runs?',
    'guide.a3':
      'Yes. Include the route, weekly or monthly frequency and usual volume per run. Tell us whether pickups are always on the same day.',
    'guide.q4': 'What if I don’t know the exact pickup date?',
    'guide.a4':
      'Leave the date blank and tell us the approximate timeframe in the message. We’ll agree on the final date with you before departure.',

    'cta.title': 'Need your goods transported?',
    'cta.text':
      'Send the route, pickup date and cargo details. We’ll get in touch to discuss your shipment.',
    'cta.button': 'Request a quote',

    'about.eyebrow': 'About us',
    'about.title': 'Beli Drim',
    'about.p1':
      'Beli Drim is a family-owned transport company headquartered in Kraljevo. We have been collecting and delivering freight across Serbia and the region since 2014.',
    'about.p2':
      'Our fleet has at least ten vehicles. To choose a vehicle, we check the dimensions and weight of the cargo, warehouse access and loading and unloading times.',
    'about.p3':
      'For recurring shipments, let us know how often you need pickups and whether volumes change. This helps us plan future trips.',
    'about.valuesTitle': 'How we work',
    'about.value1.title': 'Checks before departure',
    'about.value1.text':
      'We check cargo dimensions, weight and warehouse access.',
    'about.value2.title': 'Agreed times',
    'about.value2.text': 'We schedule pickup and delivery together with you.',
    'about.value3.title': 'Our own fleet',
    'about.value3.text':
      'We have at least ten vehicles and match one to each shipment.',
    'about.value4.title': 'Direct contact',
    'about.value4.text':
      'Discuss your route and requirements directly with our team.',

    'gallery.eyebrow': 'Gallery',
    'gallery.title': 'Our fleet',
    'gallery.intro':
      'Beli Drim trucks, trailers and vans in the yard and on the road.',
    'gallery.prev': 'Previous photo',
    'gallery.next': 'Next photo',
    'gallery.photo': 'Photo',
    'gallery.play': 'Start slideshow',
    'gallery.pause': 'Pause slideshow',
    'gallery.role': 'Carousel',
    'gallery.alt1': 'View from the cab',
    'gallery.alt2': 'Blue and white Beli Drim trucks',
    'gallery.alt3': 'Between two Beli Drim trailers',
    'gallery.alt4': 'White truck with a blue trailer',
    'gallery.alt5': 'Two parked trucks',
    'gallery.alt6': 'White truck in our fleet',
    'gallery.alt7': 'Trucks parked before departure',
    'gallery.alt8': 'Beli Drim trucks and van at sunset',
    'gallery.alt9': 'Red delivery van',
    'gallery.alt10': 'Two trucks by a field before a storm',
    'gallery.alt11': 'Rear doors of a Beli Drim trailer',

    'careers.eyebrow': 'Careers',
    'careers.title': 'Jobs for C and CE drivers',
    'careers.intro':
      'Have experience in freight transport? Explore our open positions.',
    'careers.seoText':
      'Drive domestic and international routes for a family business that offers regular pay.',
    'careers.openTitle': 'Open positions',
    'careers.role1': 'Truck driver (category C/CE)',
    'careers.role2': 'Domestic transport driver',
    'careers.role3': 'International transport driver',
    'careers.formTitle': 'Apply now',
    'careers.formNote':
      'Fill in the form and we will get back to you as soon as possible.',

    'contact.eyebrow': 'Contact',
    'contact.title': 'Contact and freight quotes',
    'contact.intro':
      'For a quote, send us the pickup and delivery locations, preferred date and cargo details.',
    'contact.phoneLabel': 'Phone',
    'contact.emailLabel': 'Email',
    'contact.addressLabel': 'Head office',
    'contact.hoursLabel': 'Working hours',
    'contact.hoursValue': 'Monday to Friday, 8 am to 8 pm',
    'contact.formTitle': 'Send an enquiry',
    'contact.map': 'Map of the Beli Drim head office',

    'form.name': 'Full name',
    'form.email': 'Email address',
    'form.phone': 'Phone number',
    'form.position': 'Position you are applying for',
    'form.message': 'Message',
    'form.send': 'Send',
    'form.sending': 'Sending…',
    'form.success': 'Thank you! Your message has been sent successfully.',
    'form.error': 'Something went wrong. Please try again or call us.',
    'form.route': 'Route and pickup dates',
    'form.origin': 'Pickup location',
    'form.destination': 'Delivery location',
    'form.date': 'Pickup date',
    'form.goods': 'Type of cargo',
    'form.remove': 'Remove calculation',
    'form.note': 'Describe your shipment or ask a question',
    'form.details': 'Additional notes (optional)',
    'form.submit': 'Send enquiry',
    'form.optional': 'Optional',

    'tools.label': 'Freight tools',
    'tools.cargo': 'Freight calculator',
    'tools.currency': 'Currency converter',
    'tools.cargoHint': 'Volume, weight and loading metres',
    'tools.currencyHint': 'Dinar exchange rates',
    'tools.guide': 'Shipping guide',
    'tools.guideHint': 'How to request a freight quote',

    'cargo.intro':
      'Combine pallets and packages of different sizes. Calculate loading metres, volume and weight for the entire shipment.',
    'cargo.dimensions': 'Cargo details',
    'cargo.preset': 'Pallet base',
    'cargo.custom': 'Custom size',
    'cargo.units': 'Quantity',
    'cargo.weight': 'Weight per item (kg)',
    'cargo.length': 'Length (cm)',
    'cargo.width': 'Width (cm)',
    'cargo.height': 'Height (cm)',
    'cargo.example':
      'Include the pallet and packaging. Add a group for each different size or weight.',
    'cargo.floor': 'Share of floor area',
    'cargo.copy': 'Copy',
    'cargo.copied': 'Copied',
    'cargo.total': 'Shipment total',
    'cargo.volume': 'Volume',
    'cargo.mass': 'Gross weight',
    'cargo.ldm': 'Loading metres',
    'cargo.send': 'Add to quote request',
    'cargo.invalid':
      'Check the marked fields. Use positive values and a whole number for quantity.',
    'cargo.note':
      'Estimated floor space without stacking. We check the actual loading layout for each shipment.',
    'cargo.explain': 'How do you calculate loading metres (LDM)?',
    'cargo.formula':
      'Divide the total footprint in square metres by a reference width of 2.4 m. A 120 × 80 cm Euro pallet uses 0.4 LDM. Height affects the volume but leaves the footprint unchanged.',
    'cargo.sample': 'Example with four pallets',
    'cargo.sampleText':
      'Four pallets of 120 × 80 × 150 cm, weighing 300 kg each, have a combined volume of 5.76 m³ and weight of 1,200 kg. They use 1.6 loading metres without stacking.',
    'cargo.reset': 'Restore example',

    'fx.intro':
      'Convert freight, tolls and other costs using the middle exchange rate of the Serbian dinar or enter an agreed rate.',
    'fx.amount': 'Amount',
    'fx.from': 'From currency',
    'fx.to': 'To currency',
    'fx.swap': 'Swap currencies',
    'fx.result': 'Converted amount',
    'fx.loading': 'Loading rates…',
    'fx.wait': 'Rates are unavailable. Enter a manual rate or retry.',
    'fx.manual': 'Use an agreed rate',
    'fx.source': 'NBS middle rate',
    'fx.manualSource': 'Manual rate',
    'fx.retry': 'Load rates',
    'fx.invalid': 'Enter a valid amount and a rate greater than zero.',
    'fx.about': 'How are costs converted?',
    'fx.text':
      'To convert euros to dinars, multiply the amount by the euro middle rate. Other currency pairs are calculated via the dinar. You can also use a rate agreed with your partner.',
    'fx.note':
      'For reference only. Bank rates and fees can affect the final amount.',
    'fx.data': 'Exchange rate data',
    'fx.equal': 'You selected the same currency.',
    'fx.actions': 'Convert costs',

    'load.group': 'Group',
    'load.list': 'Cargo groups',
    'load.add': 'Add group',
    'load.remove': 'Remove group',
    'load.max': 'Up to 8 groups per calculation.',
    'load.duplicate':
      'A new group starts with the previous dimensions. Adjust them as needed.',
    'load.edit': 'Edit cargo details',
    'load.link': 'Copy link',
    'load.print': 'Print / PDF',
    'load.private':
      'The link contains only quantities, dimensions and weights.',
    'load.printTitle': 'Shipment summary',
    'load.view': 'Cargo view',
    'load.top': 'Top view',
    'load.units': 'Total items',
    'load.shown': 'Shown',
    'load.limited': 'Above 120 items we show totals only.',
    'load.large':
      'Some items are missing from the sketch. Check the layout with your carrier.',
    'load.detail':
      'The model floor is 13.6 × 2.4 m. The sketch allows rotation with no gaps or stacking. A carrier checks actual fit, height and payload.',
    'load.warn':
      'The link is incomplete. Check all dimensions before requesting a quote.',
    'load.chart': 'Size per item',
    'load.q': 'What if my pallets are different sizes?',
    'load.a':
      'Use a separate group for each combination of dimensions and weight. Four Euro pallets and two 120 × 100 cm pallets use 2.6 LDM in total.',
    'load.try': 'Open the mixed pallet example',
    'load.source': 'Standard pallet dimensions',
    'preview.title': 'How much space do your pallets take up?',
    'preview.label': 'Cargo space',
    'preview.unit': 'Euro pallet count',
    'preview.minus': 'Remove one pallet',
    'preview.plus': 'Add one pallet',
    'preview.sample':
      'Euro pallets of 120 × 80 cm in a single layer. Set the weight, height and other sizes in the calculator.',
    'preview.link': 'Set dimensions and weight',
    'preview.surface': 'of a 13.6 × 2.4 m floor',
    'preview.depth': 'loading metres',
    'preview.note': 'Sample layout',

    'tools.trip': 'Trip costs',
    'tools.tripHint': 'Fuel, tolls and cost per km',
    'trip.title': 'Trip cost calculator',
    'trip.intro':
      'What does each kilometre cost once you include empty running? Enter your costs and compare two routes for the same truck.',
    'trip.vehicle': 'Truck and fuel',
    'trip.currency': 'Input currency',
    'trip.example':
      'The numbers are examples. Enter your own prices in the selected currency.',
    'trip.consumption': 'Fuel use (l/100 km)',
    'trip.price': 'Price per litre',
    'trip.loaded': 'Loaded (km)',
    'trip.empty': 'Empty (km)',
    'trip.tolls': 'Tolls',
    'trip.other': 'Other costs',
    'trip.first': 'Route A',
    'trip.second': 'Route B',
    'trip.compare': 'Compare a second route',
    'trip.value': 'Trip cost',
    'trip.fuel': 'Fuel',
    'trip.details': 'Cost breakdown',
    'trip.perKm': 'Per kilometre',
    'trip.perLoadedKm': 'Per loaded km',
    'trip.saveA': 'Lower cost on route A',
    'trip.saveB': 'Lower cost on route B',
    'trip.same': 'Both routes cost the same',
    'trip.invalid':
      'Check the highlighted fields. Loaded distance, fuel consumption and price per litre must be positive. Other fields can be zero.',
    'trip.change':
      'Each currency has its own entries. Use the converter to exchange an amount.',
    'trip.note':
      'Only the costs you enter are included. Ask the carrier for a freight quote.',
    'trip.convert': 'Convert total',
    'trip.links': 'Check before departure',
    'trip.source':
      'Conditions change. Open each source to check your planned route.',
    'trip.road': 'Roadworks and closures',
    'trip.border': 'Border crossings',
    'trip.tollLink': 'Toll calculator',
    'trip.provider': 'Roads of Serbia',
    'trip.formula': 'How do you calculate cost per kilometre?',
    'trip.math':
      'Add loaded and empty kilometres. Multiply the total distance by fuel consumption per 100 km and divide by 100 to get litres for the trip.',
    'trip.math2':
      'For example, 400 loaded km and 100 empty km at 30 l/100 km use 150 litres. At 200 RSD per litre, fuel costs 30,000 RSD. With 5,000 RSD in tolls, that is 70 RSD per kilometre or 87.50 RSD per loaded kilometre.',
    'trip.additional':
      'Include costs such as parking and waiting time under other costs. For a return trip, include mileage and tolls for both legs.',

    'tools.labels': 'Labels',
    'labels.title': 'Pallet and parcel labels',
    'labels.intro':
      'Enter the destination once. Each item gets its own number, with four labels per A4 sheet.',
    'labels.start': 'Create labels',
    'labels.fields': 'Label details',
    'labels.code': 'Shipment reference',
    'labels.units': 'Number of items',
    'labels.receiver': 'Recipient',
    'labels.city': 'Destination',
    'labels.address': 'Street and postcode',
    'labels.sender': 'Sender',
    'labels.note': 'Receiving note',
    'labels.serial': 'Item',
    'labels.range': 'Which labels do you need?',
    'labels.from': 'From number',
    'labels.to': 'Through number',
    'labels.valid': 'Enter a whole number between 1 and 999,999.',
    'labels.error':
      'Check the range. Select up to 100 consecutive numbers from this shipment.',
    'labels.clear': 'Clear fields',
    'labels.privacy':
      'Label details are processed in this window. Clear them when you finish on a shared device.',
    'labels.prev': 'Previous label',
    'labels.next': 'Next label',
    'labels.batch': 'Next batch',
    'labels.preview': 'Label preview',
    'labels.export': 'Print labels / PDF',
    'labels.printed': 'To print',
    'labels.sheets': 'A4 sheets',
    'labels.help': 'How do I label the entire shipment?',
    'labels.how':
      'Enter the recipient and destination. The other details are optional. Choose A4 portrait and turn off headers and footers in the print dialog. To save a file, choose PDF as your destination.',
    'labels.repeat':
      'To reprint one label, enter the same number in both range fields. Print larger shipments in batches of up to 100.',
    'labels.link': 'Enter dimensions in the freight calculator',
    'labels.fromCargo':
      'Item numbers, dimensions and weights come from your freight calculation, in group order.',
    'labels.limit':
      'Use these labels for internal identification. Check any specific labelling requirements with the recipient and carrier.',
    'labels.noPrint':
      'Before printing, enter a recipient, destination and valid range of labels.',
    'labels.other': 'Create labels without a calculation',
    'labels.overview': 'How do I add dimensions and weight?',
    'labels.attach':
      'Set dimensions and quantities in the freight calculator. Choose “Create labels” to include each group’s dimensions and weight per item.',

    'contact.save': 'Save contact',
    'contact.company': 'Company details',
    'contact.copy': 'Copy company details',
    'contact.directions': 'Open location',
    'contact.copyQuote': 'Copy enquiry',
    'contact.quote': 'Freight enquiry',
    'contact.check': 'Check the weight and dimensions before sending.',
    'contact.phoneOptional': 'Phone number (optional)',
    'contact.remove': 'Clear draft',
    'contact.pending':
      'We have no delivery confirmation. Save your enquiry and call us to check receipt.',
    'prep.title': 'Ready for pickup?',
    'prep.intro': 'Tick what you have arranged and see what is still missing.',
    'prep.border': 'Cross-border shipment',
    'prep.reset': 'Start over',
    'prep.checked': 'Checked',
    'prep.done': 'All items checked.',
    'prep.address': 'I have both addresses, postcodes and warehouse contacts.',
    'prep.times': 'I know when the goods can be collected and received.',
    'prep.goods':
      'I have the item count, dimensions and gross weight including packaging.',
    'prep.access':
      'I have checked truck access and loading and unloading facilities.',
    'prep.labels': 'Each item shows the recipient and destination.',
    'prep.broker':
      'I have checked the customs location and documents with my forwarder.',
    'prep.crossing':
      'I have discussed the border crossing and waiting time with the carrier.',
    'prep.resources': 'Preparation tools',
    'prep.source': 'Tolls, roadworks and borders',

    'tools.retry': 'The tool did not load. Please try again.',

    'net.title': 'Tools for offline use',
    'net.description':
      'Save the tools in this browser while online, then open the same address later. Live rates and enquiries require an internet connection.',
    'net.saved':
      'The tools are saved in this browser. You can convert currencies with a manual rate. The saved copy excludes addresses and form entries.',
    'net.get': 'Save tools',
    'net.refresh': 'Update saved copy',
    'net.delete': 'Remove saved copy',
    'net.busy': 'Saving tools in this browser…',
    'net.error':
      'Unable to save. Check the connection and available browser storage.',
    'net.removeError': 'The saved copy could not be removed. Try again.',
    'net.offline': 'You are offline.',
    'net.nosend':
      'You are offline. Copy your enquiry or send it after reconnecting.',
    'net.missing': 'This page is unavailable offline.',
    'net.noSubmit': 'Reconnect to submit the application.',
    'net.size': 'Up to 2 MB · on this device only',

    'load.jump': 'View layout',
    'trip.jump': 'View cost breakdown',

    'find.label': 'Search site',
    'find.close': 'Close search',
    'find.example': 'Try 12 pallets or EUR',
    'find.popular': 'Quick links',
    'find.results': 'Results',
    'find.empty': 'No results. Try a shorter search or send an enquiry.',
    'find.pallet': 'Open example in the load calculator',
    'find.roads': 'Tolls, roadworks and borders',
    'find.business': 'Company details and registration numbers',
    'find.packing': 'Numbering, dimensions and A4 printing',

    'form.changed':
      'Your previous message was sent. Later edits remain in the form.',

    'sheet.button': 'Print pickup sheet',
    'sheet.note':
      'The sheet includes only the route, date, goods and load details.',
    'sheet.title': 'Pickup worksheet',
    'sheet.check': 'Check before departure',
    'sheet.gate': 'Vehicle access and loading equipment',
    'sheet.slots': 'Time slots and contacts at both addresses',
    'sheet.cargo': 'Package count, dimensions and labels',
    'sheet.docs': 'Documents for this shipment',
    'sheet.notes': 'Driver notes',
    'sheet.source':
      'Prepared from your enquiry. Confirm arrangements with the carrier.',

    'fx.list': 'Compare currencies',
    'fx.choose': 'Select a currency to see its calculation.',

    'contact.copyAddress': 'Copy address',

    'fx.backup': 'NBS middle rate via kurs.resenje.org',

    'tools.numberHint':
      'Enter one thousand as 1000. Use a comma or a point for decimals.',

    'gallery.filter': 'Choose a vehicle type',
    'gallery.all': 'All',
    'gallery.trucks': 'Trucks',
    'gallery.trailers': 'Trailers',
    'gallery.vans': 'Vans',
    'gallery.zoom': 'Zoom in',
    'gallery.fit': 'Fit photo to screen',
    'gallery.close': 'Close photo',
    'gallery.start': 'Slideshow',
    'gallery.copy': 'Copy photo link',
    'gallery.nextStep': 'Which vehicle fits your shipment?',
    'gallery.advice':
      'Send us the route, dimensions and weight of your cargo. We’ll suggest a vehicle and check pickup availability.',
    'gallery.thumbnails': 'Choose a photo',
    'gallery.count': 'Photo count',

    'company.address': 'IV Crnogorska 30g, 36000 Kraljevo, Serbia',
    'company.legal': site.companyLegal,
    'company.tax': 'Tax ID',
    'company.id': 'Registration no.',

    'footer.tagline':
      'Reliable freight transport in Serbia and the region since 2014.',
    'footer.quicklinks': 'Quick links',
    'footer.contactTitle': 'Contact',
    'footer.legalTitle': 'Company details',
    'footer.followTitle': 'Follow us',
    'footer.rights': 'All rights reserved.',
    'footer.madeBy': 'Made by',
    'footer.top': 'Back to top',
    'footer.replay': 'Replay delivery',
  },
};

Object.assign(translations, { hr, sl, sq, de, fr, it, es, mk });
for (const [lang, copy] of Object.entries(translations)) {
  Object.assign(copy, routes[lang]);
  copy['services.card2.text'] =
    copy['areas.pickup'] + ' ' + copy['services.card2.text'];
  copy['company.legal'] = site.companyLegal;
}
translations['sr-Cyrl'] = Object.fromEntries(
  Object.entries(translations.sr).map(([key, text]) => [key, cyrillic(text)]),
);
