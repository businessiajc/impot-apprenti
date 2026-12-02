"use strict";
const assert = require("assert");
const R = require("./regles.js");
const base = { annee: "2025", contrat: "apprentissage", apprenti: "14300", autres: "0", declare: "14300" };
const v = (c) => R.analyser(Object.assign({}, base, c));
const N = (s) => s.replace(/[  ]/g, " ");
let n = 0;
function t(nom, f) { try { f(); n++; } catch (e) { console.error("ECHEC", nom, e.message); process.exitCode = 1; } }

t("tout déclaré sous le SMIC", () => { const r = v({}); assert.strictEqual(r.verdict, "trop"); assert.strictEqual(r.trop, 14300); assert.strictEqual(r.du, 0); });
t("exemple officiel 22 000 € en 2025", () => { const r = v({ apprenti: "22000", declare: "378" }); assert.strictEqual(r.verdict, "juste"); assert.strictEqual(r.du, 378); });
t("exemple officiel mal déclaré", () => { const r = v({ apprenti: "22000", declare: "22000" }); assert.strictEqual(r.trop, 21622); });
t("limite 2024", () => assert.strictEqual(v({ annee: "2024", apprenti: "25000", declare: "25000" }).du, 25000 - 21273));
t("limite 2023", () => assert.strictEqual(v({ annee: "2023", apprenti: "25000", declare: "25000" }).du, 25000 - 20815));
t("job d'été imposable", () => { const r = v({ autres: "1500", declare: "15800" }); assert.strictEqual(r.du, 1500); assert.strictEqual(r.trop, 14300); });
t("bien déclaré avec job", () => assert.strictEqual(v({ autres: "1500", declare: "1500" }).verdict, "juste"));
t("déclaré moins", () => assert.strictEqual(v({ apprenti: "30000", declare: "100" }).verdict, "moins"));
t("professionnalisation", () => assert.strictEqual(v({ contrat: "pro" }).verdict, "hors_champ"));
t("militaire", () => assert.strictEqual(v({ contrat: "militaire" }).verdict, "hors_champ"));
t("année 2022 refusée", () => assert.strictEqual(v({ annee: "2022" }).verdict, "incomplet"));
t("contrat vide", () => assert.strictEqual(v({ contrat: "" }).verdict, "incomplet"));
t("montant illisible", () => assert.strictEqual(v({ apprenti: "abc" }).verdict, "incomplet"));
t("rien déclaré", () => assert.strictEqual(v({ declare: "" }).verdict, "incomplet"));
t("formats de nombres", () => {
  assert.strictEqual(R.nombre("21 622"), 21622);
  assert.strictEqual(R.nombre("21 622 €"), 21622);
  assert.strictEqual(R.nombre("21 622"), 21622);
  assert.strictEqual(R.nombre("21.622"), 21622);
  assert.strictEqual(R.nombre("21.622,40"), 21622);
  assert.strictEqual(R.nombre("21622,60"), 21623);
  assert.ok(isNaN(R.nombre("-5")));
});
t("estimation 11 %", () => { const r = v({}); assert.strictEqual(r.estimations.find(x => x.taux === 11).impot, Math.round(14300 * 0.9 * 0.11)); });
t("échéances", () => {
  assert.strictEqual(v({ annee: "2023", apprenti: "9000", declare: "9000" }).echeance.date, "31 décembre 2026");
  assert.strictEqual(v({ annee: "2024", apprenti: "9000", declare: "9000" }).echeance.date, "31 décembre 2026");
  assert.strictEqual(v({ annee: "2025" }).echeance.date, "31 décembre 2028");
});
t("texte de réclamation", () => {
  const r = v({}); const s = N(R.reclamation(base, r));
  assert.ok(s.includes("21 622 €") && s.includes("0 €, et non de 14 300 €") && s.includes("81 bis"), s);
  assert.strictEqual(R.reclamation(base, v({ declare: "0" })), "");
});
t("écart d'arrondi", () => { assert.strictEqual(v({ apprenti: "22000", declare: "385" }).verdict, "juste"); assert.strictEqual(v({ apprenti: "22000", declare: "390" }).verdict, "trop"); assert.strictEqual(v({ apprenti: "22000", declare: "360" }).verdict, "moins"); });
t("euros",() => assert.strictEqual(N(R.euros(1234567)), "1 234 567 €"));
console.log(n + " tests OK");
