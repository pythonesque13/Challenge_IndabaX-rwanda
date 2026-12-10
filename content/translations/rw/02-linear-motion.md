---
unit: 2
machine_translated: true
model: gpt-4.1
---
<!-- page: 4 -->
# Ishami rya 2: Imyimukire igororotse (Linear motion)

## 2.1 Intera, kwimuka, umuvuduko n’umuvuduko ufite icyerekezo

- **Intera** (distance) ni uburebure bwose bw’inzira umuntu cyangwa ikintu cyanyuzemo. Ni **scalar** (ifite ingano gusa nta cyerekezo).
- **Kwimuka** (displacement) ni intera igororotse kuva aho watangiriye kugera aho urangirije, mu cyerekezo runaka. Ni **vector** (ifite ingano n’icyerekezo).
- **Umuvuduko** (speed) ni uko intera ihinduka ku gihe: $\text{speed} = \dfrac{\text{distance}}{\text{time}}$.
- **Umuvuduko ufite icyerekezo** (velocity) ni uko kwimuka bihinduka ku gihe: $v = \dfrac{\Delta s}{\Delta t}$.

| Ingano (Quantity) | Scalar cyangwa vector | SI unit |
|---|---|---|
| Intera (Distance) | Scalar | m |
| Kwimuka (Displacement) | Vector | m |
| Umuvuduko (Speed) | Scalar | m s⁻¹ |
| Umuvuduko ufite icyerekezo (Velocity) | Vector | m s⁻¹ |
| Kwihuta (Acceleration) | Vector | m s⁻² |

**Urugero.** Umunyeshuri agendana intera ya 300 m ajya iburasirazuba (east) aturutse mu rugo ajya ku isoko, hanyuma agaruka 100 m ajya iburengerazuba (west) asubira mu rugo. Intera yose yanyuzemo ni 400 m, ariko kwimuka ni 200 m ajya iburasirazuba.

**Umuvuduko rusange** (average speed) ni intera yose wagendeye ugabanyije ku gihe cyose byatwaye. **Umuvuduko ufite icyerekezo ako kanya** (instantaneous velocity) ni umuvuduko ufite icyerekezo mu mwanya runaka; kuri grafu ya kwimuka n’igihe (displacement–time graph) ni **umurambararo (gradient/slope)** wa tangente kuri uwo mwanya.

<!-- page: 5 -->
## 2.2 Kwihuta n’imibare y’imyimukire

**Kwihuta** (acceleration) ni uko umuvuduko ufite icyerekezo (velocity) uhinduka:

$$a = \frac{v - u}{t}$$

aho $u$ ari umuvuduko watangiranye (initial velocity), $v$ ari umuvuduko urangiranye (final velocity) na $t$ ari igihe byatwaye. Kwihuta kugana hasi (negative acceleration) byitwa **guhagarara buhoro buhoro (deceleration)** cyangwa **gutinda (retardation)**.

Ku myimukire igororotse ifite **kwihuta kungana (uniform/constant acceleration)**, hari imibare ine ikoreshwa:

| Imibare (Equation) | Ingano itarimo (Quantity not used) |
|---|---|
| $v = u + at$ | $s$ |
| $s = ut + \tfrac{1}{2}at^2$ | $v$ |
| $v^2 = u^2 + 2as$ | $t$ |
| $s = \dfrac{(u + v)}{2}\,t$ | $a$ |

**Uko wahitamo imibare ukoresha:** andika ibyo uzi n’icyo ushaka kumenya, hanyuma uhitemo imibare itarimo icyo utazi kandi utagikeneye.

**Urugero rikoranywe:** Imodoka nto (minibus) itangirira aho ihagaze (rest) igatangira kwihuta kungana na 2 m s⁻² mu gihe cy’amasegonda 5. Shaka umuvuduko urangiranye n’intera yagenze.
- $u = 0$, $a = 2$ m s⁻², $t = 5$ s.
- $v = u + at = 0 + 2 \times 5 = 10$ m s⁻¹.
- $s = ut + \tfrac{1}{2}at^2 = 0 + \tfrac{1}{2} \times 2 \times 25 = 25$ m.

<!-- page: 6 -->
## 2.3 Imbonerahamwe z’imyimukire (Motion graphs)

| Imbonerahamwe (Graph) | Umurambararo utanga (Gradient gives) | Agace kari munsi ya grafu gatanga (Area under graph gives) |
|---|---|---|
| Kwimuka–igihe (Displacement–time) | Umuvuduko ufite icyerekezo (Velocity) | (nta bisobanuro) |
| Umuvuduko ufite icyerekezo–igihe (Velocity–time) | Kwihuta (Acceleration) | Kwimuka (Displacement) |
| Kwihuta–igihe (Acceleration–time) | (uko kwihuta guhinduka) | Impinduka y’umuvuduko ufite icyerekezo (Change in velocity) |

- Umurongo ugororotse uca ku murongo wa horizontal kuri grafu y’umuvuduko ufite icyerekezo n’igihe (velocity–time graph) bivuze **umuvuduko uhoraho** (constant velocity) (nta kwihuta).
- Umurongo ugororotse uca ku murongo wa slant (sloping) bivuze **kwihuta kungana** (uniform acceleration).
- Umurongo ucuramye (curve) kuri grafu ya kwimuka n’igihe bivuze ko umuvuduko ufite icyerekezo uri guhinduka.

## 2.4 Kugwa kw’icyo kintu (Free fall)

Ikintu kiri kugwa kigengwa gusa n’imbaraga z’uburemere (gravity) (ntabwo harebwa imbaraga z’ikirere/air resistance) kiri mu **kugwa kw’icyo kintu (free fall)**. Ibintu byose biri mu kugwa kw’icyo kintu hafi y’ubutaka bifite kwihuta kungana, $g \approx 9.8$ m s⁻², bijya hasi. Imibare y’imyimukire ikoreshwa uko yakabaye, aho $a = g$ (ufata ko kujya hasi ari byiza/positive) cyangwa $a = -g$ (ufata ko kujya hejuru ari byiza/positive).

**Urugero rikoranywe:** Ifu (stone) irekuwe iva ku kiraro igakubita amazi nyuma y’amasegonda 3. Uburebure bw’ikiraro: $s = \tfrac{1}{2}gt^2 = \tfrac{1}{2} \times 9.8 \times 9 = 44.1$ m. Umuvuduko ku gihe ikubise amazi: $v = gt = 29.4$ m s⁻¹.

Ku kintu giteruwe kijyanwa hejuru n’umuvuduko $u$: igihe kigera ku burebure ntarengwa $t = \dfrac{u}{g}$, uburebure ntarengwa $h = \dfrac{u^2}{2g}$.

**Ikosa rikunze gukorwa:** aho kigeze hejuru cyane (highest point) umuvuduko ufite icyerekezo uba ari zeru ariko kwihuta (acceleration) ni $g$ igana hasi, si zeru.
