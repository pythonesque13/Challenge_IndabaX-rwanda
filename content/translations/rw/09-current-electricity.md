---
unit: 9
machine_translated: true
model: gpt-4.1
---
<!-- page: 24 -->
# Ishami rya 9: Amashanyarazi anyura mu muyoboro (Current electricity)

## 9.1 Umuyoboro w’amashanyarazi n’itandukaniro ry’umuriro (Electric current and potential difference)

**Umuyoboro w’amashanyarazi** (umuyoboro w’amashanyarazi [electric current]) ni igipimo cy’ubwihuta bw’uko amashanyarazi anyura ahantu:

$$I = \frac{Q}{t}$$

Igipimo cyawo ni **ampere (A)**: 1 A = 1 C s⁻¹. Mu byuma (metals), umuyoboro w’amashanyarazi utwarwa n’uduce duto twitwa elektroni zigenda ziva ku cyuma gifite umuriro muke (negative terminal) zijya ku gifite umuriro mwinshi (positive terminal). **Umuyoboro usanzwe w’amashanyarazi** (conventional current) ufatwa ko uturuka ku cyuma gifite umuriro mwinshi ujya ku gifite umuriro muke.

**Itandukaniro ry’umuriro (potential difference, p.d.)** hagati y’ahantu habiri ni umurimo wakozwe (ingufu zashyizweho) kuri buri gace k’amashanyarazi kanyuze hagati yabyo: $V = \dfrac{W}{Q}$. Igipimo: volt (V).

| Igipimo | Ikimenyetso | Igipimo | Gupimisha | Uko gihuza |
|---|---|---|---|---|
| Umuyoboro w’amashanyarazi | $I$ | ampere (A) | Amameteri (Ammeter) | Mu murongo umwe (In series) |
| Itandukaniro ry’umuriro | $V$ | volt (V) | Volumeteri (Voltmeter) | Muri parareli (In parallel) |
| Imyitwarire (Resistance) | $R$ | ohm (Ω) | Ohmeteri (Ohmmeter) | Ku gice cy’umurongo (circuit off) |

## 9.2 Itegeko rya Ohm n’imyitwarire (Ohm's law and resistance)

*Umuyoboro w’amashanyarazi unyura mu muyoboro w’icyuma uba ugereranyije neza n’itandukaniro ry’umuriro ririho, igihe ubushyuhe n’ibindi bintu bidahinduka.*

$$V = IR$$

**Imyitwarire** (imyitwarire [resistance]) y’umugozi iterwa n’uburebure bwawo $L$, ubuso bw’aho unyura $A$ n’ubwoko bw’icyuma (ubushobozi bwo kwitambika amashanyarazi [resistivity]) $\rho$: $R = \dfrac{\rho L}{A}$.

<!-- page: 25 -->
## 9.3 Imyitwarire (resistors) ihujwe mu murongo umwe no muri parareli (series and parallel)

| | Mu murongo umwe (Series) | Muri parareli (Parallel) |
|---|---|---|
| Umuyoboro w’amashanyarazi | Uba umwe kuri buri resistor | Ugabanywamo amashami: $I = I_1 + I_2$ |
| Itandukaniro ry’umuriro | Rigabanywamo: $V = V_1 + V_2$ | Riba rimwe kuri buri shami |
| Imyitwarire yose hamwe | $R = R_1 + R_2 + \dots$ | $\dfrac{1}{R} = \dfrac{1}{R_1} + \dfrac{1}{R_2} + \dots$ |
| Iyo habayeho gucika kumwe | Umurongo wose urahagarara | Andi mashami arakomeza gukora |

Inzu zihuza amashanyarazi **muri parareli** (parallel) kugira ngo buri gikoresho kibone umuriro wose wa 230 V (mu Rwanda) kandi gishobore kuzimwa cyangwa kwaka ukwacyo.

**Urugero rukemuwe.** Imyitwarire ya 6 Ω na 3 Ω ihujwe muri parareli kuri batiri ya 12 V. $\dfrac{1}{R} = \dfrac{1}{6} + \dfrac{1}{3} = \dfrac{1}{2}$, bityo $R = 2$ Ω na $I = \dfrac{12}{2} = 6$ A. Umuyoboro unyura kuri resistor ya 6 Ω: $\dfrac{12}{6} = 2$ A; kuri 3 Ω: 4 A.

**Ikosa rikunze gukorwa:** Imyitwarire yose hamwe muri parareli ihora ari **nke** kurusha iya resistor ntoya kurusha izindi.

<!-- page: 26 -->
## 9.4 Ingufu z’amashanyarazi n’imbaraga (Electrical energy and power)

$$P = VI = I^2R = \frac{V^2}{R}, \qquad E = Pt = VIt$$

Sosiyete zitanga amashanyarazi nka REG (Rwanda Energy Group) zishyira igiciro kuri **kilowatt-isaha (kWh)**: 1 kWh $= 1000 \text{ W} \times 3600 \text{ s} = 3.6 \times 10^6$ J.

| Igikoresho | Imbaraga (Power rating) | Igihe gikoreshwa ku munsi | Ingufu ku munsi |
|---|---|---|---|
| Itara rya LED | 10 W | 5 h | 0.05 kWh |
| Televiziyo | 100 W | 4 h | 0.4 kWh |
| Udukoresho tw’amashanyarazi (fer à repasser) | 1000 W | 0.5 h | 0.5 kWh |
| Firigo (Refrigerator) | 150 W | 24 h | 3.6 kWh |

**Urugero rukemuwe.** Niba 1 kWh igura 182 Rwf, firigo iri hejuru ikoresha $3.6 \times 182 \approx 655$ Rwf ku munsi.

## 9.5 Imbaraga zitangwa n’isoko n’imyitwarire y’imbere (Electromotive force and internal resistance)

**Imbaraga zitangwa n’isoko (electromotive force, e.m.f.)** $\varepsilon$ za selile ni ingufu itanga kuri buri coulomb y’amashanyarazi. Kubera ko selile nyayo ifite **imyitwarire y’imbere** (internal resistance) $r$, itandukaniro ry’umuriro riri ku mpera riba rito kurusha e.m.f. igihe umuyoboro unyura:

$$\varepsilon = I(R + r) \quad \Rightarrow \quad V = \varepsilon - Ir$$

**Umutekano w’amashanyarazi:** fuse na circuit breaker bihagarika umuyoboro igihe urenze urugero; umugozi w’ubutaka (earth wire) urinda abantu gukubitwa n’amashanyarazi igihe igikoresho gifite igikonoshwa cy’icyuma kibayeho umuriro.
