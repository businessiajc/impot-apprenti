# Salaire d'apprenti : avez-vous payé trop d'impôt ?

En France, le salaire d'un apprenti n'est imposable que pour la part qui dépasse le SMIC annuel (article 81 bis du Code général des impôts). Quand tout le salaire est déclaré, le foyer paie trop. Cet outil fait le calcul année par année.

**Utiliser : https://businessiajc.github.io/impot-apprenti/**

On entre trois montants : le salaire net imposable d'apprenti, les autres salaires de la même année, le montant déclaré. L'outil donne :

- le salaire déclaré en trop ;
- l'impôt payé en trop, en ordre de grandeur, pour chaque taux marginal ;
- la date limite pour réclamer ;
- un texte de réclamation à relire et compléter.

Exemple : 14 300 € de salaire d'apprenti en 2025, tous déclarés. Il fallait déclarer 0 €. Pour un foyer au taux marginal de 11 %, l'impôt payé en trop est de l'ordre de 1 416 €.

| Revenus de | Exonéré jusqu'à | Réclamer avant le |
|---|---|---|
| 2023 | 20 815 € | 31/12/2026 |
| 2024 | 21 273 € | 31/12/2026 (date sûre, voir la page) |
| 2025 | 21 622 € | 31/12/2028 |

## Budget 2027

Le Sénat avait voté un amendement ramenant l'exonération des apprentis à trois SMIC mensuels. Le texte définitif, adopté le 18 décembre 2026, ne le reprend pas : l'exonération est conservée. Calcul et sources : https://businessiajc.github.io/impot-apprenti/senat-2027.html (tests : `node test_senat.js`).

## Sources

Lues le 2 décembre 2026 : service-public.gouv.fr F11249, F110, F33885 ; brochures pratiques de l'impôt sur le revenu publiées par impots.gouv.fr pour les revenus 2023, 2024 et 2025.

## Limites

Information générale, pas un conseil fiscal. L'estimation d'impôt ignore la décote et le plafonnement du quotient familial : le simulateur officiel donne le chiffre exact. Ne couvre pas le contrat de professionnalisation ni les apprentis militaires (pas d'exonération).

## Données

Tout se calcule dans le navigateur. Aucun serveur, aucun cookie, aucune mesure d'audience. La page interdit les connexions sortantes (`Content-Security-Policy`).

## Développer

`regles.js` contient la logique, sans dépendance. Tests : `node test.js`.

Écrit avec l'aide d'une IA (Claude). Licence MIT.
Le sujet en vidéo : [Pas Si Vite](https://www.youtube.com/@pas.si.vite8).
