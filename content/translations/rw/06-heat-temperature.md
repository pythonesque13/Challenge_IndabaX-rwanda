---
unit: 6
machine_translated: true
model: gpt-4.1
---
<!-- page: 16 -->
# Ishami rya 6: Ubushyuhe n’itangwa ry’ubushyuhe (Temperature and heat transfer)

## 6.1 Ubushyuhe n’itangwa ry’ubushyuhe (Temperature and heat)

- **Ubushyuhe** (Temperature) ni igipimo cyerekana uko ikintu gishyushye cyangwa gikonje. Bihuzwa n’ingufu z’imbaraga z’udukoko tugize icyo kintu. Igipimo mpuzamahanga (SI unit): kelivini (kelvin, K).
- **Ihatirwa ry’ubushyuhe** (Heat) ni ingufu (energy) ziva ku kintu gishyushye zijya ku kintu gikonje kubera itandukaniro ry’ubushyuhe. Igipimo mpuzamahanga: ijulu (joule, J).

**Ikosa rikunze gukorwa:** ubushyuhe (temperature) n’ihatirwa ry’ubushyuhe (heat) si kimwe. Ikidendezi cy’amazi ashyushye (bathtub of warm water) gifite ingufu nyinshi imbere muri cyo kurusha igikombe cy’amazi abira (cup of boiling water), nubwo ubushyuhe bwacyo buri hasi.

### Ibipimo by’ubushyuhe (Temperature scales)

$$T(\text{K}) = \theta(^{\circ}\text{C}) + 273$$

| Ikigero gihamye (Fixed point) | Selisiyusi (Celsius) | Kelivini (Kelvin) | Faharenayiti (Fahrenheit) |
|---|---|---|---|
| Ubushyuhe buke bushoboka (Absolute zero) | −273 °C | 0 K | −459 °F |
| Igihe urubura rususuruka (Melting point of pure ice) | 0 °C | 273 K | 32 °F |
| Ubushyuhe busanzwe bw’umubiri (Normal body temperature) | 37 °C | 310 K | 98.6 °F |
| Igihe amazi abira (Boiling point of pure water at 1 atm) | 100 °C | 373 K | 212 °F |

Mu misozi miremire, nko muri Musanze, amazi abira munsi ya 100 °C kubera ko umwuka w’ikirere uba uri hasi (atmospheric pressure is lower).

### Ibyuma bipima ubushyuhe (Thermometers)

| Icyuma gipima ubushyuhe (Thermometer) | Ikintu gipimwa (Thermometric property) |
|---|---|
| Icyuma kirimo amazi cyangwa umuti (Liquid-in-glass: mercury, alcohol) | Kwaguka kw’amazi cyangwa umuti (Expansion of a liquid) |
| Termokopure (Thermocouple) | Imbaraga z’amashanyarazi hagati y’ibyuma bibiri (Electromotive force (voltage) between two metals) |
| Icyuma gipima ubushyuhe hakoreshejwe umuriro (Resistance thermometer) | Impinduka y’umuriro mu cyuma (Electrical resistance of a metal) |
| Icyuma gipima ubushyuhe hakoreshejwe umwuka udahinduka (Constant-volume gas thermometer) | Umuvuduko w’umwuka (Pressure of a gas) |

<!-- page: 17 -->
## 6.2 Ubushobozi bwihariye bwo kubika ubushyuhe n’ubushyuhe bwo guhindura icyiciro (Specific heat capacity and latent heat)

**Ubushobozi bwihariye bwo kubika ubushyuhe** ($c$, specific heat capacity) ni ingufu z’ihatirwa ry’ubushyuhe (heat) zikenewe ngo ubushyuhe bwa 1 kg y’ikintu cyiyongereho 1 K:

$$Q = mc\,\Delta\theta$$

| Ikintu (Substance) | Ubushobozi bwihariye bwo kubika ubushyuhe (J kg⁻¹ K⁻¹) |
|---|---|
| Amazi (Water) | 4200 |
| Urubura (Ice) | 2100 |
| Aluminimu (Aluminium) | 900 |
| Umuringa (Copper) | 390 |
| Icyuma (Iron) | 450 |

Ubushobozi bwo kubika ubushyuhe bwinshi bw’amazi (water’s high specific heat capacity) busobanura impamvu inyanja n’ibiyaga nka Kivu bishyuha cyangwa bikakonja gahoro, ndetse n’impamvu amazi akoreshwa mu mashini y’imodoka (car radiators).

**Urugero rukoze:** Ingufu zikenewe ngo ushyuhe 2 kg z’amazi kuva kuri 20 °C kugeza kuri 70 °C: $Q = 2 \times 4200 \times 50 = 420\,000$ J $= 420$ kJ.

**Ubushyuhe bwihariye bwo guhindura icyiciro** ($l$, specific latent heat) ni ingufu z’ihatirwa ry’ubushyuhe (heat) zikenewe ngo 1 kg y’ikintu gihindure icyiciro (state) kitazamuye ubushyuhe bwacyo: $Q = ml$. Ku mazi, ubushyuhe bwo gushonga (latent heat of fusion) $= 3.34 \times 10^5$ J kg⁻¹ naho ubushyuhe bwo kubira (latent heat of vaporisation) $= 2.26 \times 10^6$ J kg⁻¹.

<!-- page: 18 -->
## 6.3 Itangwa ry’ubushyuhe (Heat transfer)

| Uburyo (Mode) | Uko bikora (How it works) | Bikeneye ikinyabutabire? (Needs a medium?) | Urugero (Example) |
|---|---|---|---|
| Gucisha ubushyuhe (Conduction) | Udukoko dushyushye duhererekanya ingufu n’utundi; elektroni zigenda mu byuma (free electrons in metals) | Yego (ahantu hakomeye cyane: solids) | Ikiyiko cy’icyuma mu cyayi gishyushye kirashyuha |
| Guhinduranya ubushyuhe (Convection) | Amazi cyangwa umwuka bishyuha, bikaguka, bikoroha bikazamuka; ibikonje bigasimbura | Yego (amazi n’umwuka: liquids and gases) | Umuyaga uva ku butaka ujya ku kiyaga hafi ya Kivu (Land and sea breezes near Lake Kivu) |
| Gutanga ubushyuhe hakoreshejwe imirasire (Radiation) | Ingufu zitwarwa n’imirasire y’amashanyarazi (electromagnetic (infrared) waves) | Oya | Ubushyuhe buturuka ku zuba bugera ku isi |

**Abakira neza n’abarekura neza ubushyuhe bwa radiyo (Good and bad emitters/absorbers of radiation):** Inyuma y’umukara itagaragara (dull black surfaces) niyo yakira neza kandi isohora neza ubushyuhe; inyuma y’umweru cyangwa ishashagirana (shiny white or silver surfaces) ntizakira neza ahubwo zigarura imirasire. Ni yo mpamvu imiyoboro y’amazi y’izuba (solar water heaters) iba ifite ibara ry’umukara.

**Umuvuduko wo gucisha ubushyuhe** (Rate of conduction) mu kintu kigari: $\dfrac{Q}{t} = \dfrac{kA\,\Delta\theta}{d}$, aho $k$ ari ubushobozi bwo gucisha ubushyuhe (thermal conductivity), $A$ ni ubuso, $d$ ni ubugari (thickness).

**Kugabanya igihombo cy’ubushyuhe (Reducing heat loss):** icupa rya vacuum (vacuum flask) rigabanya gucisha ubushyuhe (conduction) no guhinduranya ubushyuhe (convection) rikoresheje vacuum hagati y’inkuta ebyiri, kandi rigabanya gutanga ubushyuhe bwa radiyo (radiation) rikoresheje inyuma ishashagirana (silvered surfaces).
