// Szavak a betűkirakáshoz. Csak az kerül elő, aminek minden betűjét bekapcsolták.
const ABC = 'a á b c cs d dz dzs e é f g gy h i í j k l ly m n ny o ó ö ő p q r s sz t ty u ú ü ű v w x y z zs'.split(' ');
const WORDS = ('alma málna iskola mese ló tó só lila sál tál toll olló kanna kanál lakat malom titok tea ital mama mák mók sas kos állat olaj tinta minta zokni maki kakas saláta sziget ' +
'elem lemez álom alom mell nem kis sok tele zene motolla asztal szem szoknya szalma szilva szita szív szánkó szőlő szék szoba szél szamár óra róka virág kutya cica baba autó hajó gomba eper répa ' +
'körte dió torta fa ház hal kéz zebra béka őz süti csiga gyík nyúl zsák tyúk üveg bagoly dzseki fű út város kép papír ég híd ajtó ablak ágy bab bál barack banán bárány béke bot búza cápa ' +
'cérna cipő cukor csavar cső csillag csónak csont csoki csokor csirke dal dob dinnye doboz domb egér ebéd emlő erdő eső este fal farkas fazék fecske fej fenyő fésű fiú folyó fóka futó fül ' +
'füzet galamb gép gida gitár gól golyó görög gumi gyár gyerek gyufa gyűrű hab hang harang hat hegy hinta híd hó hold homok hős húr hús hűtő iker inga ing írás játék jég jegy juh kabát kacsa ' +
'kád kakaó kalap kapu kard kecske kefe kenyér keksz kert király kocka kocsi konyha korona korsó kosár kő könyv kör kút lámpa lány láb láng lap leves levél liba libikóka liliom ló lovag madár majom ' +
'makk maci mackó mag méh méz mező moly mókus motor nap nadrág narancs nád nyár nyíl nyak óvoda oroszlán orr ollók orsó ököl öv őr őszi pad palota pálya park patak pék póló pók pohár puli rák ' +
'rajz retek rét rigó robot rózsa ruha rizs sajt sál sapka sár sátor sárkány sün seprű sí sín sör sütő tábla takaró tányér tavasz tej tél telefon teknős tető tigris tojás torony tök tőr ' +
'tükör tűz tű tűzoltó udvar uszoda ujj utca ügy űrhajó vár váza varjú veréb víz vonat zászló zápor zene zoknik zöld zongora zsiráf zsömle dzsem dzsungel lyuk gally édes ének érem kályha ' +
'hó tó kiskutya kiscica nátha málnás almás iskolás mesék kosok kalitka mozi lomb násza ikrek nyuszi').split(' ')
  .filter((w, i, a) => a.indexOf(w) === i && !['emlő', 'sör', 'motolla', 'mók', 'mell', 'görög', 'násza', 'őszi', 'juh', 'moly', 'ollók', 'kosok', 'zoknik', 'tőr', 'alom'].includes(w));
function splitWord(w) {
  const out = [];
  for (let i = 0; i < w.length;) {
    let n = 1;
    for (const k of [3, 2]) if (i + k <= w.length && ABC.includes(w.substr(i, k))) { n = k; break; }
    out.push(w.substr(i, n)); i += n;
  }
  return out;
}
const wordsFor = set => WORDS.filter(w => splitWord(w).every(x => set.includes(x)));
if (typeof module !== 'undefined') module.exports = { ABC, WORDS, splitWord, wordsFor };
