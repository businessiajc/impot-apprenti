/* Salaire d'apprenti : part exonérée d'impôt sur le revenu (CGI art. 81 bis).
   Limites = SMIC annuel de l'année, lues dans les brochures pratiques impots.gouv.fr (IR 2024, 2025, 2026) le 2 décembre 2026. */
(function (racine) {
  "use strict";
  var LIMITES = { 2023: 20815, 2024: 21273, 2025: 21622 };
  var ECHEANCES = {
    2023: { date: "31 décembre 2026", note: "Impôt mis en recouvrement en 2024 : dernier mois pour réclamer." },
    2024: { date: "31 décembre 2026", note: "Date sûre. Deux fiches officielles ne donnent pas la même limite pour les revenus 2024 : ne prenez pas de risque, réclamez ce mois-ci." },
    2025: { date: "31 décembre 2028", note: "La correction en ligne a fermé le 30 novembre 2026. Il faut maintenant une réclamation." }
  };
  var TAUX = [0, 11, 30, 41];

  function aujourdhui() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  /* Ce que dit la date limite le jour où l'on consulte (jour au format AAAA-MM-JJ). */
  function echeance(annee, jour) {
    if (annee === 2023 && jour > "2026-12-31")
      return { clos: true, date: "31 décembre 2026", note: "Le délai ordinaire pour des revenus 2023 imposés en 2024 est terminé. Si votre avis a été établi plus tard (rectification), la date court à partir de cet avis : demandez à votre service des impôts." };
    if (annee === 2024 && jour > "2027-12-31")
      return { clos: true, date: "31 décembre 2027", note: "Le délai ordinaire pour des revenus 2024 imposés en 2025 est terminé. Si votre avis a été établi plus tard (rectification), demandez à votre service des impôts." };
    if (annee === 2024 && jour > "2026-12-31")
      return { date: "31 décembre 2027", note: "C'est la date de la règle générale. Une fiche officielle indiquait le 31 décembre 2026, passé : la réclamation peut être refusée. Déposez sans attendre." };
    if (annee === 2025 && jour > "2028-12-31")
      return { clos: true, date: "31 décembre 2028", note: "Le délai ordinaire pour des revenus 2025 est terminé." };
    return ECHEANCES[annee];
  }

  function nombre(x) {
    if (x === undefined || x === null) return NaN;
    var s = String(x).replace(/[\s  ]/g, "").replace(",", ".");
    s = s.replace(/€/g, "");
    if (/^\d{1,3}(\.\d{3})+(\.\d{1,2})?$/.test(s)) s = s.replace(/\.(?=\d{3}(\D|$))/g, "");
    if (s === "") return 0;
    if (!/^\d+(\.\d+)?$/.test(s)) return NaN;
    return Math.round(parseFloat(s));
  }
  function euros(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €";
  }

  /* e = { annee, contrat, apprenti, autres, declare } (montants nets imposables, en euros) */
  function analyser(e, jour) {
    var r = { verdict: "", lignes: [], notes: [] };
    var annee = Number(e.annee);
    if (!LIMITES[annee]) { r.verdict = "incomplet"; r.lignes.push("Choisissez une année entre 2023 et 2025."); return r; }
    if (e.contrat === "pro") {
      r.verdict = "hors_champ";
      r.lignes.push("Un contrat de professionnalisation n'ouvre pas droit à cette exonération : tout le salaire est imposable.");
      return r;
    }
    if (e.contrat === "militaire") {
      r.verdict = "hors_champ";
      r.lignes.push("Les apprentis militaires relèvent du Code de la défense : pas d'exonération, tout le salaire est imposable.");
      return r;
    }
    if (e.contrat !== "apprentissage") { r.verdict = "incomplet"; r.lignes.push("Indiquez le type de contrat."); return r; }
    var a = nombre(e.apprenti), o = nombre(e.autres), d = nombre(e.declare);
    if (isNaN(a) || isNaN(o) || isNaN(d)) { r.verdict = "incomplet"; r.lignes.push("Un montant n'est pas lisible : chiffres seulement, sans centimes de préférence."); return r; }
    if (a <= 0) { r.verdict = "incomplet"; r.lignes.push("Entrez le salaire net imposable perçu comme apprenti cette année-là."); return r; }
    if (d <= 0) { r.verdict = "incomplet"; r.lignes.push("Entrez le montant de salaires déclaré pour l'apprenti (0 si rien n'a été déclaré : dans ce cas, rien à réclamer)."); return r; }

    var limite = LIMITES[annee];
    var exonere = Math.min(a, limite);
    var du = Math.max(0, a - limite) + o;
    var trop = d - du;
    r.limite = limite; r.exonere = exonere; r.du = du; r.trop = trop; r.annee = annee;
    r.lignes.push("Part exonérée en " + annee + " : " + euros(exonere) + " (limite de l'année : " + euros(limite) + ").");
    r.lignes.push("Salaires à déclarer pour lui : " + euros(du) + (o ? " (dont " + euros(o) + " hors apprentissage)" : "") + ". Montant déclaré : " + euros(d) + ".");
    if (trop <= 10) {
      r.verdict = trop < -10 ? "moins" : "juste";
      if (trop !== 0 && trop >= -10) r.lignes.push("Écart de " + euros(Math.abs(trop)) + " : négligeable, sans doute un arrondi.");
      if (trop < -10) r.lignes.push("Le montant déclaré est inférieur de " + euros(-trop) + " à ce qu'il fallait déclarer d'après vos chiffres. Vérifiez vos montants avant toute démarche.");
      return r;
    }
    r.echeance = echeance(annee, jour || aujourdhui());
    r.verdict = r.echeance.clos ? "clos" : "trop";
    r.lignes.push(euros(trop) + " de salaire déclarés en trop.");
    var base = trop * 0.9;
    r.estimations = TAUX.map(function (t) { return { taux: t, impot: Math.round(base * t / 100) }; });
    r.notes.push("Estimation : 10 % de frais déduits, puis le taux marginal du foyer. La décote et le plafonnement du quotient familial peuvent changer le chiffre réel. Le simulateur officiel donne le montant exact.");
    r.notes.push("Plafond : on ne récupère jamais plus que l'impôt payé cette année-là, inscrit sur l'avis. Un apprenti qui déclare seul un petit salaire paie souvent peu ou rien à cause de la décote.");
    return r;
  }

  function reclamation(e, r) {
    if (!r || r.verdict !== "trop") return "";
    return [
      "Objet : réclamation, impôt sur les revenus de " + r.annee + ", salaire d'apprenti (article 81 bis du CGI)",
      "",
      "Madame, Monsieur,",
      "",
      "[Prénom Nom de l'apprenti] était titulaire d'un contrat d'apprentissage du [date de début] au [date de fin].",
      "En " + r.annee + ", le salaire net imposable perçu au titre de ce contrat s'élève à " + euros(nombre(e.apprenti)) + ".",
      "Ce salaire est exonéré dans la limite de " + euros(r.limite) + ". Le montant à déclarer était de " + euros(r.du) + ", et non de " + euros(nombre(e.declare)) + ".",
      "",
      "Je vous demande de corriger l'imposition des revenus de " + r.annee + " et de rembourser l'impôt payé en trop.",
      "",
      "Pièces jointes : contrat d'apprentissage ; bulletin de paie de décembre " + r.annee + " (cumul net imposable) ; [autres bulletins si plusieurs employeurs].",
      "",
      "[Prénom Nom du déclarant], numéro fiscal : [à compléter]"
    ].join("\n");
  }

  var api = { LIMITES: LIMITES, ECHEANCES: ECHEANCES, echeance: echeance, aujourdhui: aujourdhui, analyser: analyser, reclamation: reclamation, nombre: nombre, euros: euros };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else racine.Regles = api;
})(this);
