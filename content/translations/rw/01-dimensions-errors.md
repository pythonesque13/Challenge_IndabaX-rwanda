---
unit: 1
machine_translated: true
model: gpt-4.1
---
<!-- page: 1 -->
# Ishami rya 1: Ibipimo n’isuzuma ry’amakosa

## 1.1 Ibipimo by’ibinyabuzima n’ingero za SI

**Igipimo cy'ikinyabuzima** (physical quantity) ni imiterere iyo ari yo yose ishobora gupimwa no kugaragazwa nk’umubare ufite igipimo (unit). Ibipimo by’ibinyabuzima bigabanyijemo **ibipimo shingiro** (fundamental/base quantities) n’**ibipimo bikomotseho** (derived quantities). Sisitemu Mpuzamahanga y’Ibipimo (SI) igena ibipimo shingiro birindwi.

| Igipimo shingiro (Base quantity) | Ikimenyetso (Symbol) | Ingero ya SI (SI unit) | Ikimenyetso cy’ingero (Unit symbol) | Igipimo (Dimension) |
|---|---|---|---|---|
| Uburebure (Length) | $l$ | metero (metre) | m | [L] |
| Ibiro (Mass) | $m$ | kilogarama (kilogram) | kg | [M] |
| Igihe (Time) | $t$ | isegonda (second) | s | [T] |
| Umuyoboro w’amashanyarazi (Electric current) | $I$ | ampere | A | [I] |
| Ubushyuhe (Temperature) | $T$ | kelivini (kelvin) | K | [θ] |
| Ingano y’ikinyabutabire (Amount of substance) | $n$ | mole | mol | [N] |
| Ubukana bw’urumuri (Luminous intensity) | $I_v$ | kandela (candela) | cd | [J] |

**Igipimo gikomotseho** (derived quantity) kiboneka iyo uhuje ibipimo shingiro ukoresheje gukuba cyangwa kugabanya. Urugero, umuvuduko (velocity) ni uburebure bugabanyijwe n’igihe, bityo ingero yawo ni m/s.

<!-- page: 2 -->
## 1.2 Ibipimo by’ibipimo by’ibinyabuzima

**Igipimo** (dimension) cy’ikintu kigaragaza uko gishingiye ku bipimo shingiro. Dushyira ibipimo mu nkomezi.

| Igipimo gikomotseho (Derived quantity) | Itegeko rigena (Defining equation) | Ingero ya SI (SI unit) | Ibipimo (Dimensions) |
|---|---|---|---|
| Ubuso (Area) | $A = l \times w$ | m² | [L²] |
| Umuvuduko (Velocity) | $v = \dfrac{d}{t}$ | m s⁻¹ | [LT⁻¹] |
| Kwihuta (Acceleration) | $a = \dfrac{\Delta v}{t}$ | m s⁻² | [LT⁻²] |
| Imbaraga (Force) | $F = ma$ | N (kg m s⁻²) | [MLT⁻²] |
| Akazi, ingufu (Work, energy) | $W = Fd$ | J (kg m² s⁻²) | [ML²T⁻²] |
| Imbaraga zikorwa mu gihe (Power) | $P = \dfrac{W}{t}$ | W (kg m² s⁻³) | [ML²T⁻³] |
| Umuvuduko w’igitutu (Pressure) | $p = \dfrac{F}{A}$ | Pa (kg m⁻¹ s⁻²) | [ML⁻¹T⁻²] |
| Ubucucike (Density) | $\rho = \dfrac{m}{V}$ | kg m⁻³ | [ML⁻³] |

Imibare isanzwe, impuzandengo z’inyurabwenge (angles in radians) n’imibare igabanya ibintu bisa ni **ibipimo bidafite igipimo** (dimensionless).

### Imikoreshereze y’isuzuma ry’ibipimo (dimensional analysis)

1. **Gusuzuma ko ingero zingana (homogeneity) mu bisobanuro.** Itegeko rishobora kuba ari ukuri gusa iyo buri gice cyaryo gifite ibipimo bingana. Urugero: muri $v^2 = u^2 + 2as$, buri gice gifite ibipimo [L²T⁻²], bityo itegeko rihuje ibipimo.
2. **Guhindura ingero** (units) kuva muri sisitemu imwe ujya mu yindi.
3. **Gukura imibanire** (relationships) hagati y’ibintu. Urugero: igihe $T$ cy’umurishyo (pendulum) gishingira ku burebure $l$, ibiro $m$ n’ihuta rya gravity $g$, twandika $T = k\, l^x m^y g^z$. Guhuza ibipimo bitanga $x = \tfrac{1}{2}$, $y = 0$, $z = -\tfrac{1}{2}$, bityo $T = k\sqrt{\dfrac{l}{g}}$. Igerageza rigaragaza ko $k = 2\pi$.

**Imbibi:** isuzuma ry’ibipimo ntirishobora kubona imibare idafite igipimo nka $2\pi$, kandi ntirishobora kugaragaza niba itegeko ari ukuri mu by’ukuri, ahubwo rishobora gusa kugaragaza niba rihuje ibipimo.

<!-- page: 3 -->
## 1.3 Amakosa mu bipimo

Buri gipimo kigira kutizewe neza. **Ikosa** (error) ni itandukaniro riri hagati y’agaciro wapimye n’agaciro nyakuri.

| Ubwoko bw’ikosa (Type of error) | Impamvu (Cause) | Urugero (Example) | Uko wakagabanya (How to reduce) |
|---|---|---|---|
| Ikosa rihoraho (Systematic error) | Igikoresho cyangiritse cyangwa uburyo bukoreshwa butari bwo; rihora mu cyerekezo kimwe | Ikosa rya zero kuri vernier caliper | Gupima neza ibikoresho, gukosora ikosa rya zero |
| Ikosa ritunguranye (Random error) | Impinduka zidateganijwe | Igihe cyo kugerageza gukoresha isaha | Gusubiramo igipimo inshuro nyinshi ugafata impuzandengo |
| Ikosa rya parallax (Parallax error) | Ijisho ritari mu murongo uhuje n’igipimo | Gusoma kuri rula uri ku ruhande | Kureba neza mu murongo uhuje n’igipimo |

### Ikosa nyakuri, ikosa rigereranywa n’ikosa rya centi

Iyo igipimo gipimwe nka $x \pm \Delta x$:

- **Ikosa nyakuri** (absolute error): $\Delta x$ (gifite igipimo kimwe na $x$). Ku gipimo kimwe, akenshi ni igice cya kabiri cy’uduce duto duto tw’igikoresho.
- **Ikosa rigereranywa** (relative error): $\dfrac{\Delta x}{x}$
- **Ikosa rya centi** (percentage error): $\dfrac{\Delta x}{x} \times 100\%$

### Uko amakosa akwirakwira (Propagation of errors)

| Imikorere (Operation) | Igisubizo (Result) | Ikosa mu gisubizo (Error in result) |
|---|---|---|
| Iteranyo (Sum) | $Z = A + B$ | $\Delta Z = \Delta A + \Delta B$ |
| Itandukaniro (Difference) | $Z = A - B$ | $\Delta Z = \Delta A + \Delta B$ |
| Igiteranyo (Product) | $Z = AB$ | $\dfrac{\Delta Z}{Z} = \dfrac{\Delta A}{A} + \dfrac{\Delta B}{B}$ |
| Igabanya (Quotient) | $Z = \dfrac{A}{B}$ | $\dfrac{\Delta Z}{Z} = \dfrac{\Delta A}{A} + \dfrac{\Delta B}{B}$ |
| Imbaraga (Power) | $Z = A^n$ | $\dfrac{\Delta Z}{Z} = n\dfrac{\Delta A}{A}$ |

**Urugero rukemuwe.** Uburebure bw’urukiramende ni $(5.0 \pm 0.1)$ cm naho ubugari ni $(2.0 \pm 0.1)$ cm. Ubuso ni $A = 10.0$ cm². Ikosa rigereranywa ni $\dfrac{0.1}{5.0} + \dfrac{0.1}{2.0} = 0.02 + 0.05 = 0.07$, bityo $\Delta A = 0.07 \times 10.0 = 0.7$ cm². Igisubizo: $A = (10.0 \pm 0.7)$ cm².

**Imibare ifite agaciro** (Significant figures): igisubizo cya nyuma ntigomba kurenza imibare ifite agaciro nke cyane mu bipimo byakoreshejwe.
