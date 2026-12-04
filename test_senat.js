"use strict";
const assert = require("assert");
const S = require("./senat.js");
let n = 0;
function t(nom, f) { try { f(); n++; } catch (e) { console.error("ECHEC", nom, e.message); process.exitCode = 1; } }
t("exemple officiel F1419 : 30 000 € -> 2 103,99", () => assert.ok(Math.abs(S.brut(30000) - 2103.99) < 0.001));
t("exemple officiel F34328 : 1 400 € après décote 1 136,50", () => assert.ok(Math.abs(S.decote(1400) - 1136.5) < 0.001));
t("décote : au-dessus de 1 982, rien", () => assert.strictEqual(S.decote(2000), 2000));
t("déduction mini, maxi, petit salaire", () => { assert.strictEqual(S.deduction(3000), 509); assert.strictEqual(S.deduction(300), 300); assert.strictEqual(S.deduction(200000), 14555); assert.strictEqual(S.deduction(20000), 2000); });
t("limites", () => { assert.strictEqual(S.LIMITE_ACTUELLE, 21622); assert.strictEqual(S.LIMITE_SENAT, 5405); });
t("14 300 € seul : rien avant, rien après", () => { const r = S.comparer(14300, 0); assert.strictEqual(r.actuel.impot, 0); assert.strictEqual(r.senat.impot, 0); assert.strictEqual(r.senat.imposable, 8895); assert.strictEqual(r.ajoute, 8895); });
t("14 300 € rattaché", () => assert.deepStrictEqual(S.comparer(14300, 0).parents.map(x => x.impot), [881, 2402, 3282]));
t("sous 5 405 € : aucun effet", () => assert.strictEqual(S.comparer(5000, 0).ajoute, 0));
t("au-dessus de la limite actuelle : écart plafonné", () => assert.strictEqual(S.comparer(30000, 0).ajoute, 21622 - 5405));
t("30 000 € seul", () => { const r = S.comparer(30000, 0); assert.strictEqual(r.actuel.impot, 0); const rev = (30000 - 5405) * 0.9; const g = (rev - 11600) * 0.11; assert.strictEqual(r.senat.impot, Math.round(g - (897 - 0.4525 * g))); });
t("seuils : encadrement", () => { for (const l of [S.LIMITE_ACTUELLE, S.LIMITE_SENAT]) { const x = S.seuil(l); assert.ok(S.impotSeul(S.imposable(x, 0, l)) > 0); assert.strictEqual(S.impotSeul(S.imposable(x - 1, 0, l)), 0); } assert.strictEqual(S.seuil(S.LIMITE_ACTUELLE) - S.seuil(S.LIMITE_SENAT), 21622 - 5405); });
t("nombres", () => { assert.strictEqual(S.nombre("14 300 €"), 14300); assert.strictEqual(S.nombre("14.300,50"), 14301); assert.strictEqual(S.nombre(""), 0); assert.ok(isNaN(S.nombre("abc"))); assert.ok(isNaN(S.nombre("-5"))); });
console.log(n + " contrôles passés");
if (process.argv[2] === "table") {
  console.log("seuil actuel", S.seuil(S.LIMITE_ACTUELLE), "seuil Sénat", S.seuil(S.LIMITE_SENAT));
  for (const s of [12000, 18000, 24000, 30000]) { const r = S.comparer(s, 0); console.log(s, r.actuel.impot, r.senat.impot, r.ajoute, r.parents.map(x => x.impot)); }
}
