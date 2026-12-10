---
unit: 9
title: Current electricity
title_rw: Umuyagankuba utembera
subject: Physics
level: S4
---

<!-- page: 24 -->
# Unit 9: Current electricity

## 9.1 Electric current and potential difference

**Electric current** is the rate of flow of charge:

$$I = \frac{Q}{t}$$

Its unit is the **ampere (A)**: 1 A = 1 C s⁻¹. In metals, current is carried by free electrons, which move from the negative terminal to the positive terminal. **Conventional current** is taken to flow from positive to negative.

**Potential difference (p.d.)** between two points is the work done (energy transferred) per unit charge moving between them: $V = \dfrac{W}{Q}$. Unit: volt (V).

| Quantity | Symbol | Unit | Measured with | Connected |
|---|---|---|---|---|
| Current | $I$ | ampere (A) | Ammeter | In series |
| Potential difference | $V$ | volt (V) | Voltmeter | In parallel |
| Resistance | $R$ | ohm (Ω) | Ohmmeter | Across the component (circuit off) |

## 9.2 Ohm's law and resistance

*The current through a metallic conductor is directly proportional to the potential difference across it, provided the temperature and other physical conditions remain constant.*

$$V = IR$$

The **resistance** of a wire depends on its length $L$, cross-sectional area $A$ and the material's **resistivity** $\rho$: $R = \dfrac{\rho L}{A}$.

<!-- page: 25 -->
## 9.3 Resistors in series and in parallel

| | Series | Parallel |
|---|---|---|
| Current | Same through every resistor | Divides between branches: $I = I_1 + I_2$ |
| Potential difference | Divides: $V = V_1 + V_2$ | Same across every branch |
| Total resistance | $R = R_1 + R_2 + \dots$ | $\dfrac{1}{R} = \dfrac{1}{R_1} + \dfrac{1}{R_2} + \dots$ |
| Effect of one break | Whole circuit stops | Other branches still work |

Houses are wired in **parallel** so that each appliance gets the full mains voltage (230 V in Rwanda) and can be switched independently.

**Worked example.** A 6 Ω and a 3 Ω resistor are connected in parallel to a 12 V battery. $\dfrac{1}{R} = \dfrac{1}{6} + \dfrac{1}{3} = \dfrac{1}{2}$, so $R = 2$ Ω and $I = \dfrac{12}{2} = 6$ A. Current through the 6 Ω resistor: $\dfrac{12}{6} = 2$ A; through the 3 Ω resistor: 4 A.

**Common mistake:** the total resistance in parallel is always **smaller** than the smallest individual resistance.

<!-- page: 26 -->
## 9.4 Electrical energy and power

$$P = VI = I^2R = \frac{V^2}{R}, \qquad E = Pt = VIt$$

Electricity companies such as REG (Rwanda Energy Group) charge per **kilowatt-hour (kWh)**: 1 kWh $= 1000 \text{ W} \times 3600 \text{ s} = 3.6 \times 10^6$ J.

| Appliance | Power rating | Time used per day | Energy per day |
|---|---|---|---|
| LED bulb | 10 W | 5 h | 0.05 kWh |
| Television | 100 W | 4 h | 0.4 kWh |
| Electric iron | 1000 W | 0.5 h | 0.5 kWh |
| Refrigerator | 150 W | 24 h | 3.6 kWh |

**Worked example.** If 1 kWh costs 182 Rwf, the refrigerator above costs $3.6 \times 182 \approx 655$ Rwf per day.

## 9.5 Electromotive force and internal resistance

The **electromotive force (e.m.f.)** $\varepsilon$ of a cell is the energy it gives to each coulomb of charge. Because a real cell has **internal resistance** $r$, the terminal p.d. is less than the e.m.f. when current flows:

$$\varepsilon = I(R + r) \quad \Rightarrow \quad V = \varepsilon - Ir$$

**Electrical safety:** fuses and circuit breakers cut the current if it becomes too large; the earth wire protects users from shocks if a metal casing becomes live.
