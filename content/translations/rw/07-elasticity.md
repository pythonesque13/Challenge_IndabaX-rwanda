---
unit: 7
machine_translated: true
model: gpt-4.1
---
<!-- page: 19 -->
# Ishami rya 7: Kwisubiraho (Elasticity)

## 7.1 Imyitwarire y’ibikoresho bisubira (elastic) n’ibitagaruka (plastic)

**Kwisubiraho** (elasticity) ni ubushobozi bw’ikintu bwo kugaruka ku ishusho n’ingano byacyo bya mbere nyuma yo gukurwaho imbaraga zacyahinduye. Ikintu kiguma cyarahindutse burundu kigaragaza imyitwarire **itagaruka** (plastic behaviour).

| Ibikoresho bisubira (Elastic materials) | Ibikoresho bitagaruka (Plastic materials) |
|---|---|
| Umugozi wa rubber, isoko ya fer (steel spring), umupira wa velo (bicycle tube) | Ifu y’ibumba (clay), plasticine, ifu y’ifu itose (wet dough) |

## 7.2 Itegeko rya Hooke (Hooke's law)

*Muri gahunda yo kwisubiraho (elastic limit), ukwiyongera k’isoko (spring) kugenda kungana n’imbaraga (force) zishyizweho.*

$$F = kx$$

aho $F$ ari imbaraga (N), $x$ ni ukwiyongera (extension) (m) na $k$ ni **umurambararo w’isoko** (spring constant) (N m⁻¹). Isoko ikomeye cyane ifite $k$ nini.

**Ingero z’ibipimo by’igerageza** (isoko yashyizweho uburemere, $g = 10$ N kg⁻¹):

| Uburemere (g) | Imbaraga (N) | Uburebure (cm) | Ukwiyongera (cm) |
|---|---|---|---|
| 0 | 0.0 | 10.0 | 0.0 |
| 100 | 1.0 | 12.0 | 2.0 |
| 200 | 2.0 | 14.0 | 4.0 |
| 300 | 3.0 | 16.0 | 6.0 |
| 400 | 4.0 | 18.1 | 8.1 |
| 500 | 5.0 | 21.0 | 11.0 |

Uhereye ku mirongo ya mbere, $k = \dfrac{1.0}{0.02} = 50$ N m⁻¹. Iyo urenze hafi 400 g, ukwiyongera ntikigenda kungana n’imbaraga: **umurongo w’uburinganire** (limit of proportionality) wararenze.

**Ikosa rikunze gukorwa:** ukwiyongera (extension) ni ukwiyongera k’uburebure ($x = l - l_0$), si uburebure bwose.

<!-- page: 20 -->
## 7.3 Isoko mu rukurikirane no mu murongo umwe (Springs in series and parallel)

| Uko isoko ziteguye (Arrangement) | Umurambararo w’isoko rusange (Effective spring constant) |
|---|---|
| Urukurikirane (Series) | $\dfrac{1}{k} = \dfrac{1}{k_1} + \dfrac{1}{k_2}$ |
| Umurongo umwe (Parallel) | $k = k_1 + k_2$ |

Isoko ebyiri zingana zishyizwe mu rukurikirane (series) zirambuka kabiri kurusha imwe ku mbaraga zimwe; iyo zishyizwe mu murongo umwe (parallel) zirambuka inshuro imwe kuri kabiri.

## 7.4 Umuvuduko w’imbaraga, igipimo cyo kurambuka na Young's modulus

Ku muyoboro (wire) ufite uburebure bw’itangiriro $L$ n’ubuso bw’icyerekezo $A$ warambuwe n’imbaraga $F$ ukagira ukwiyongera $e$:

- **Umuvuduko w’imbaraga** (tensile stress) $\sigma = \dfrac{F}{A}$ (igipimo ni Pa cyangwa N m⁻²)
- **Igipimo cyo kurambuka** (tensile strain) $\varepsilon = \dfrac{e}{L}$ (nta gipimo)
- **Young's modulus** $E = \dfrac{\text{stress}}{\text{strain}} = \dfrac{FL}{Ae}$ (igipimo ni Pa)

| Ibikoresho (Material) | Young's modulus (Pa) |
|---|---|
| Icyuma (Steel) | $2.0 \times 10^{11}$ |
| Umuringa (Copper) | $1.2 \times 10^{11}$ |
| Ikirahure (Glass) | $7.0 \times 10^{10}$ |
| Rubber | hafi $10^{7}$ |

**Ingufu zibitse mu isoko cyangwa umugozi warambuwe** (elastic potential energy): $E = \tfrac{1}{2}Fx = \tfrac{1}{2}kx^2$, bingana n’agace kari munsi y’umurongo w’imbaraga n’ukwiyongera (force–extension graph).

**Aho by’ingenzi ku murongo w’umuvuduko n’igipimo cyo kurambuka (stress–strain curve):** umurongo w’uburinganire (limit of proportionality), umurongo ntarengwa wo kwisubiraho (elastic limit), aho itangira kurambuka cyane (yield point), umuvuduko ntarengwa w’imbaraga (ultimate tensile stress), aho icika (breaking point). Ibikoresho **binyerera** (ductile materials) nko ku muringa birambuka cyane mbere yo gucika; ibikoresho **bikomeye ariko byoroshye gucika** (brittle materials) nko ku kirahure bicika bitunguranye nta kurambuka cyane.
