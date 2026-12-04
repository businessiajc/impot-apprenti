/* Salaire d'apprenti : règle actuelle contre amendement I-5 au PLF 2027, adopté par le Sénat (pas une loi).
   Montants des revenus 2025, pris comme étalon : le texte voté n'écrit aucune année d'application.
   Sources lues le 4 décembre 2026 : service-public F11249 (21 622 €), impots.gouv.fr (5 405 €),
   F1419 (barème), F34328 (décote, seuil de 61 €), F1989 (déduction de 10 %). */
(function (racine) {
  "use strict";
  var LIMITE_ACTUELLE = 21622, LIMITE_SENAT = 5405;
  var BAREME = [[11600, 0], [29579, 11], [84577, 30], [181917, 41], [Infinity, 45]];

  function imposable(apprenti, autres, limite) { return Math.max(0, apprenti - limite) + autres; }
  function deduction(salaires) { return Math.min(Math.max(salaires * 0.1, Math.min(509, salaires)), 14555); }
  function brut(revenu) {
    var bas = 0, total = 0;
    for (var i = 0; i < BAREME.length; i++) {
      if (revenu > bas) total += (Math.min(revenu, BAREME[i][0]) - bas) * BAREME[i][1] / 100;
      bas = BAREME[i][0];
    }
    return total;
  }
  function decote(impot) { return impot > 1982 ? impot : Math.max(0, impot - Math.max(0, 897 - 0.4525 * impot)); }
  /* Célibataire, une part, aucun autre revenu ni réduction. */
  function impotSeul(salaires) {
    var i = decote(brut(salaires - deduction(salaires)));
    return i < 61 ? 0 : Math.round(i);
  }
  function seuil(limite) {
    var bas = 0, haut = 200000;
    while (haut - bas > 1) {
      var m = Math.floor((bas + haut) / 2);
      if (impotSeul(imposable(m, 0, limite)) > 0) haut = m; else bas = m;
    }
    return haut;
  }
  function comparer(apprenti, autres) {
    var a = imposable(apprenti, autres, LIMITE_ACTUELLE), s = imposable(apprenti, autres, LIMITE_SENAT);
    var plus = s - a;
    return {
      actuel: { imposable: a, impot: impotSeul(a) },
      senat: { imposable: s, impot: impotSeul(s) },
      ajoute: plus,
      parents: [11, 30, 41].map(function (t) { return { taux: t, impot: Math.round(plus * 0.9 * t / 100) }; })
    };
  }
  function nombre(x) {
    var s = String(x === undefined || x === null ? "" : x).replace(/[\s  €]/g, "");
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, "");
    s = s.replace(",", ".");
    if (s === "") return 0;
    return /^\d+(\.\d+)?$/.test(s) ? Math.round(parseFloat(s)) : NaN;
  }
  function euros(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €"; }

  var api = { LIMITE_ACTUELLE: LIMITE_ACTUELLE, LIMITE_SENAT: LIMITE_SENAT, imposable: imposable, deduction: deduction, brut: brut, decote: decote, impotSeul: impotSeul, seuil: seuil, comparer: comparer, nombre: nombre, euros: euros };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else racine.Senat = api;
})(this);
