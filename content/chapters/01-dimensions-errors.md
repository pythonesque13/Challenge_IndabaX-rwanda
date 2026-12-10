---
unit: 1
title: Dimensions and error analysis
title_rw: Ingano shingiro n'isesengura ry'amakosa
subject: Physics
level: S4
---

<!-- page: 1 -->
# Unit 1: Dimensions and error analysis

## 1.1 Physical quantities and SI units

A **physical quantity** is any property that can be measured and expressed as a number with a unit. Physical quantities are either **fundamental** (base) quantities or **derived** quantities. The International System of Units (SI) defines seven base quantities.

| Base quantity | Symbol | SI unit | Unit symbol | Dimension |
|---|---|---|---|---|
| Length | $l$ | metre | m | [L] |
| Mass | $m$ | kilogram | kg | [M] |
| Time | $t$ | second | s | [T] |
| Electric current | $I$ | ampere | A | [I] |
| Temperature | $T$ | kelvin | K | [θ] |
| Amount of substance | $n$ | mole | mol | [N] |
| Luminous intensity | $I_v$ | candela | cd | [J] |

A **derived quantity** is obtained by combining base quantities through multiplication or division. For example, velocity is length divided by time, so its unit is m/s.

<!-- page: 2 -->
## 1.2 Dimensions of physical quantities

The **dimension** of a quantity shows how it depends on the base quantities. We write dimensions in square brackets.

| Derived quantity | Defining equation | SI unit | Dimensions |
|---|---|---|---|
| Area | $A = l \times w$ | m² | [L²] |
| Velocity | $v = \dfrac{d}{t}$ | m s⁻¹ | [LT⁻¹] |
| Acceleration | $a = \dfrac{\Delta v}{t}$ | m s⁻² | [LT⁻²] |
| Force | $F = ma$ | N (kg m s⁻²) | [MLT⁻²] |
| Work, energy | $W = Fd$ | J (kg m² s⁻²) | [ML²T⁻²] |
| Power | $P = \dfrac{W}{t}$ | W (kg m² s⁻³) | [ML²T⁻³] |
| Pressure | $p = \dfrac{F}{A}$ | Pa (kg m⁻¹ s⁻²) | [ML⁻¹T⁻²] |
| Density | $\rho = \dfrac{m}{V}$ | kg m⁻³ | [ML⁻³] |

Pure numbers, angles in radians and ratios of the same quantity are **dimensionless**.

### Uses of dimensional analysis

1. **Checking homogeneity of equations.** An equation can only be correct if every term has the same dimensions. Example: in $v^2 = u^2 + 2as$, each term has dimensions [L²T⁻²], so the equation is dimensionally consistent.
2. **Converting units** from one system to another.
3. **Deriving relationships** between quantities. Example: if the period $T$ of a pendulum depends on its length $l$, mass $m$ and gravitational acceleration $g$, we write $T = k\, l^x m^y g^z$. Matching dimensions gives $x = \tfrac{1}{2}$, $y = 0$, $z = -\tfrac{1}{2}$, so $T = k\sqrt{\dfrac{l}{g}}$. Experiment shows $k = 2\pi$.

**Limitation:** dimensional analysis cannot find dimensionless constants such as $2\pi$, and it cannot tell whether an equation is physically correct, only whether it is dimensionally consistent.

<!-- page: 3 -->
## 1.3 Measurement errors

Every measurement has some uncertainty. An **error** is the difference between the measured value and the true value.

| Type of error | Cause | Example | How to reduce |
|---|---|---|---|
| Systematic error | Faulty instrument or method; always in the same direction | Zero error on a vernier caliper | Calibrate instruments, correct zero error |
| Random error | Unpredictable variations | Reaction time with a stopwatch | Repeat readings and take the mean |
| Parallax error | Eye not perpendicular to the scale | Reading a ruler at an angle | Look straight at the scale |

### Absolute, relative and percentage errors

If a quantity is measured as $x \pm \Delta x$:

- **Absolute error:** $\Delta x$ (same unit as $x$). For a single reading it is usually half the smallest division of the instrument.
- **Relative error:** $\dfrac{\Delta x}{x}$
- **Percentage error:** $\dfrac{\Delta x}{x} \times 100\%$

### Propagation of errors

| Operation | Result | Error in result |
|---|---|---|
| Sum | $Z = A + B$ | $\Delta Z = \Delta A + \Delta B$ |
| Difference | $Z = A - B$ | $\Delta Z = \Delta A + \Delta B$ |
| Product | $Z = AB$ | $\dfrac{\Delta Z}{Z} = \dfrac{\Delta A}{A} + \dfrac{\Delta B}{B}$ |
| Quotient | $Z = \dfrac{A}{B}$ | $\dfrac{\Delta Z}{Z} = \dfrac{\Delta A}{A} + \dfrac{\Delta B}{B}$ |
| Power | $Z = A^n$ | $\dfrac{\Delta Z}{Z} = n\dfrac{\Delta A}{A}$ |

**Worked example.** The length of a rectangle is $(5.0 \pm 0.1)$ cm and its width is $(2.0 \pm 0.1)$ cm. The area is $A = 10.0$ cm². The relative error is $\dfrac{0.1}{5.0} + \dfrac{0.1}{2.0} = 0.02 + 0.05 = 0.07$, so $\Delta A = 0.07 \times 10.0 = 0.7$ cm². Result: $A = (10.0 \pm 0.7)$ cm².

**Significant figures:** a final answer should not have more significant figures than the least precise measurement used.
