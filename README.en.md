# PDE Visualization

[简体中文](README.md) · **English** · [Live catalog](https://felixjiashengfu.github.io/pde-visualization/) · [v1.0.0 source release](https://github.com/FelixJiashengFu/pde-visualization/releases/tag/v1.0.0) · [Experiment notebook](docs/experiments/README.md)

[![CI](https://github.com/FelixJiashengFu/pde-visualization/actions/workflows/verify-topic-math.yml/badge.svg)](https://github.com/FelixJiashengFu/pde-visualization/actions/workflows/verify-topic-math.yml)
[![Release](https://img.shields.io/github/v/release/FelixJiashengFu/pde-visualization)](https://github.com/FelixJiashengFu/pde-visualization/releases/latest)
[![License](https://img.shields.io/badge/license-MIT-2f6fb0)](LICENSE)
![Offline](https://img.shields.io/badge/offline-21%20%2F%2021-2f9d7f)

PDE Visualization is an interactive collection of **21 topics** in 6 categories. Each Chinese-language lesson brings together a model, its initial and boundary conditions, a derivation, live plots, and the assumptions behind the results. Adjust a parameter to update the plots and readouts. Every topic has a mathematical verification script you can run locally.

[Quick start](#quick-start) · [Learning paths](#learning-paths) · [Topic index](#topic-index) · [Implementation and verification](#implementation-and-verification) · [Contributing](#contributing) · [References](#references)

## What the experiments measure

<a href="docs/experiments/README.md"><img src="docs/experiments/images/fourier-cover.png" width="960" alt="Live Fourier experiment in Chromium. The square-wave partial sum at N = 80 overshoots beside its jump. the panel on the right zooms in on the first peak."></a>

This is a live browser capture. Switching the same square wave to Fejér means removes the overshoot and broadens the transition. The remaining readouts come from the same offline browser run. [Settings, raw readouts, and capture commands](docs/experiments/README.md)

| Experiment | Reproduced measurement | Open |
| --- | --- | --- |
| Fourier partial sum of a square wave | At $`N=80`$, the overshoot is approximately **8.95%** of the jump height. With Fejér means it is **0.00%**. | [Experiment 1](https://felixjiashengfu.github.io/pde-visualization/topics/fourier-series/#exp1) |
| Heat on the half-line | At $`t=0.25`$, the fixed-temperature and insulated endpoints leave **80.9%** and **100.00%** of the initial heat, respectively. The finest grid refinement in the sourced case reduces maximum error by a factor of **4.01**. | [Reflection](https://felixjiashengfu.github.io/pde-visualization/topics/heat-reflection-duhamel/#exp1) · [Grid comparison](https://felixjiashengfu.github.io/pde-visualization/topics/heat-reflection-duhamel/#exp3) |
| Laplace iteration | At $`N=32`$, Jacobi, Gauss–Seidel, and optimal SOR take **2,931 / 1,474 / 97 iterations** to reach relative iteration error $`10^{-6}`$. | [Experiment 2](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-iterative/#exp2) |
| Two KdV solitons | With $`k_1=2,k_2=1`$, the browser’s finite-window peak estimates give phase shifts of roughly **+1.094 / −2.188** for the fast and slow solitons. | [Phase shifts](https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/#structure) |

## Quick start

### Browse and share

1. Open the [GitHub Pages catalog](https://felixjiashengfu.github.io/pde-visualization/). Browse the categories or search for an equation, abbreviation, or method such as `Crank Nicolson`, `CFL`, or `格林函数`. The catalog URL preserves the query and category for sharing.
2. Read the domain and initial and boundary conditions first. Change one parameter at a time and compare the plot, legend, and readout. Use the in-page section link to share an experiment.
3. Record the topic, section, parameter values, mesh size, final time, and readout. A section URL with these settings lets another reader reproduce the run manually.

### Local and offline use

Use the download link on any catalog card to save its standalone `index.html`. All 21 topics in the current source open offline. Two-dimensional plots use Canvas. Some 3D experiments require WebGL. A current Chromium, Firefox, or Safari build supports the native MathML used in some lessons. Computation runs in the browser.

```bash
git clone https://github.com/FelixJiashengFu/pde-visualization.git
cd pde-visualization
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/`, or open the root or topic `index.html` directly from disk. To pin the tagged release, download the source ZIP or TAR from the [v1.0.0 release](https://github.com/FelixJiashengFu/pde-visualization/releases/tag/v1.0.0). That tag has 19 fully offline lessons. The live site reflects the commit deployed to GitHub Pages.

| Symptom | What to check |
| --- | --- |
| You saved the GitHub file viewer | Follow the file’s **Raw** link and save the resulting `index.html`. |
| Formulas are missing or look like unrendered notation | Open the distributable `topics/<slug>/index.html` from the same revision in an up-to-date browser. |
| A 3D view fails to start | Check hardware acceleration or WebGL settings. Continue with the topic’s available 2D experiments and text. |
| A plot appears frozen | Check pause and time controls, allow the calculation to finish, and verify that JavaScript is enabled. |
| Refinement leaves a visible discrepancy | Record the time step, boundary conditions, norm, and reference. Distinguish truncation of the space or time domain, discretization error, and iteration error. |

## Learning paths

| Path | Suggested sequence | What to look for |
| --- | --- | --- |
| Start with boundary conditions | [Fourier series](topics/fourier-series/README.md) → [Heat equation](topics/heat-equation/README.md) → [Reflection and Duhamel](topics/heat-reflection-duhamel/README.md) | How odd and even extensions enforce the endpoint condition, and how heat changes with boundary flux |
| Start with propagation | [First-order characteristics](topics/first-order-characteristics/README.md) → [d’Alembert](topics/wave-dalembert/README.md) → [Huygens](topics/wave-huygens/README.md) → [Burgers](topics/burgers-equation/README.md) | Use the domain of dependence to locate arrivals and the flux jump condition to calculate shock speed |
| Start with boundary-value problems | [Harmonic functions](topics/harmonic-functions/README.md) → [Poisson and Green’s functions](topics/poisson-green/README.md) → [Weak solutions and Sobolev spaces](topics/weak-solutions-sobolev/README.md) | Compare the regularity needed for pointwise formulas, boundary integrals, and weak formulations |
| Start with discretization error | [Numerical stability](topics/numerical-schemes/README.md) → [Laplace iteration](topics/laplace-iterative/README.md) → [KdV](topics/kdv-soliton/README.md) | Distinguish amplification, numerical phase, residual, error, and invariant drift |

The lessons assume calculus and some ordinary differential equations. Make a testable prediction before changing a parameter and use the plot to check the assumptions and magnitude.

## Topic Index

The collection has **21 topics** in 6 categories, grouped by their main use in teaching. Each check count links to its script and includes structural assertions where applicable. Every topic in the current source has a standalone page.

### Hyperbolic · Waves and Vibration (6)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **String with friction damping** | `u_tt = a²u_xx − cu_t + f` with vibration, energy decay, uniqueness and stability | [23/23](topics/damped-wave/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/damped-wave/) · [Notes](topics/damped-wave/README.md) |
| **Maxwell and Euler systems** | Electromagnetic and acoustic waves, nonlinear conservation laws, with an FDTD dielectric slab, HLL shock tube, 17 experiments | [51/51](topics/maxwell-euler/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/maxwell-euler/) · [Notes](topics/maxwell-euler/README.md) |
| **Wave equation: d'Alembert and characteristics** | `u_tt = c²u_xx` with travelling-wave splitting, domain of dependence, reflections on a finite string, energy conservation | [12/12](topics/wave-dalembert/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/wave-dalembert/) · [Notes](topics/wave-dalembert/README.md) |
| **Circular drum: Bessel modes and nodal lines** | `uₜₜ = c²Δu` on the unit disk, with `J_m` zeros, nodal circles and diameters, frequency ratios | [22/22](topics/circle-drum/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/circle-drum/) · [Notes](topics/circle-drum/README.md) |
| **First-order equations and characteristics** | `uₜ + c uₓ = f` with variable coefficients, shock time `t*`, Rankine–Hugoniot speed, Lax entropy condition | [24/24](topics/first-order-characteristics/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/first-order-characteristics/) · [Notes](topics/first-order-characteristics/README.md) |
| **Waves in 2D and 3D: Huygens' principle** | `u = f(r − ct)/r`, the 2D tail, clean passage in 3D, CFL bound and energy | [28/28](topics/wave-huygens/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/wave-huygens/) · [Notes](topics/wave-huygens/README.md) |

### Parabolic · Heat and Diffusion (3)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **Heat equation: separation, heat kernel, stability** | `u_t = k u_xx` with mode decay, heat-kernel convolution and infinite propagation speed, explicit scheme `r ≤ ½` | [15/15](topics/heat-equation/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/heat-equation/) · [Notes](topics/heat-equation/README.md) |
| **Fisher–KPP reaction–diffusion** | `uₜ = Duₓₓ + ru(1−u)`. travelling fronts, `c* = 2√(Dr)`, measured front speed, maximum principle | [28/28](topics/fisher-kpp/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/fisher-kpp/) · [Notes](topics/fisher-kpp/README.md) |
| **Half-line and sourced diffusion: reflection and Duhamel's principle** | `u_t = u_xx + f` on `x>0`, with odd / even extension for Dirichlet / Neumann ends, slicing a source into initial data, checked against Crank–Nicolson at `O(h²)` | [34/34](topics/heat-reflection-duhamel/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/heat-reflection-duhamel/) · [Notes](topics/heat-reflection-duhamel/README.md) |

### Elliptic · Potentials and Equilibrium (5)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **Harmonic functions: rectangles and cuboids** | `Δu = 0` following Strauss 6.1–6.2, separation of variables, decay of boundary modes, maximum principle. 3D experiments use WebGL | [Boundary conditions, fourth-order residual, structure](topics/laplace-rectangles-cuboids/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-rectangles-cuboids/) · [Notes](topics/laplace-rectangles-cuboids/README.md) |
| **Harmonic functions: from boundary to interior** | `Δu = 0` with the Poisson formula, mean-value property, strong maximum principle, Green's identities and energy | [15/15](topics/harmonic-functions/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/harmonic-functions/) · [Notes](topics/harmonic-functions/README.md) |
| **Hopf maximum principle** | `Δu ≥ 0` with the boundary-point lemma, barrier functions, outward normal derivative | [10/10](topics/hopf-maximum-principle/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/hopf-maximum-principle/) · [Notes](topics/hopf-maximum-principle/README.md) |
| **Poisson equation: fundamental solution, Green's functions, images** | `Δu = f` with images for half-plane / disk / ball, series Green's function on a rectangle, five-point scheme `O(h²)` | [36/36](topics/poisson-green/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/poisson-green/) · [Notes](topics/poisson-green/README.md) |
| **Weak solutions and Sobolev spaces** | `−u'' = f` with weak derivatives, weak form, Lax–Milgram, Galerkin FEM orders `O(h)`/`O(h²)`, Poincaré constant | [15/15](topics/weak-solutions-sobolev/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/weak-solutions-sobolev/) · [Notes](topics/weak-solutions-sobolev/README.md) |

### Nonlinear and Coupled (3)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **Burgers' equation: shocks and viscous smoothing** | `uₜ + uuₓ = νuₓₓ` with crossing characteristics, Cole–Hopf shock, finite-volume grid convergence | [22/22](topics/burgers-equation/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/burgers-equation/) · [Notes](topics/burgers-equation/README.md) |
| **KdV: solitons and two-soliton collisions** | `uₜ + 6uuₓ + uₓₓₓ = 0` with a single soliton, Hirota two-soliton, phase shift, conserved quantities | [28/28](topics/kdv-soliton/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/) · [Notes](topics/kdv-soliton/README.md) |
| **Turing patterns: Gray–Scott** | Two-species linear instability, dispersion relation, `(F,k)` phase diagram (teaching sketch), 2D patterns | [37/37](topics/turing-patterns/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/turing-patterns/) · [Notes](topics/turing-patterns/README.md) |

### Analysis Tools · Series and Convergence (2)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **Power series: same radius** | `Σaₙzⁿ`, its termwise integral and derivative share one radius. The visualization shows the ratio test and convergence disk. | [27/27](topics/power-series-radius/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/power-series-radius/) · [Notes](topics/power-series-radius/README.md) |
| **Fourier series: partial sums and Gibbs** | Sine / cosine / full series and extensions, Gibbs overshoot, Fejér means, coefficient decay vs smoothness, Parseval | [16/16](topics/fourier-series/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/fourier-series/) · [Notes](topics/fourier-series/README.md) |

### Numerical Methods · Stability and Solvers (2)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **Stability and dispersion** | `\|G(θ)\| ≤ 1`, FTCS, upwind, centred, Lax–Wendroff, Crank–Nicolson, wave schemes and numerical phase speed | [33/33](topics/numerical-schemes/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/numerical-schemes/) · [Notes](topics/numerical-schemes/README.md) |
| **Iterative solvers for Laplace** | Five-point scheme with `ρ_J = cos πh`, `ρ_GS = ρ_J²`, optimal SOR `ω`, convergence curves and grid dependence | [27/27](topics/laplace-iterative/source/verify.cjs) | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-iterative/) · [Notes](topics/laplace-iterative/README.md) |

## Implementation and verification

```mermaid
flowchart LR
    A["Root index.html<br/>Categories, search, and links"] --> B["Topic index.html<br/>Lesson, controls, and bundled assets"]
    S["Topic source<br/>Inline script or source/ build input"] --> B
    B --> V["Topic verify.cjs<br/>Numerical and structural checks"]
    S --> P["Build consistency<br/>Regenerate and compare"]
    A --> C["Catalog and documentation checks"]
    B --> D["Offline Chromium smoke tests<br/>Load lessons and exercise controls"]
    V --> CI["GitHub Actions"]
    P --> CI
    C --> CI
    D --> CI
```

Third-party dependencies, numerical kernels, and controls are bundled into topic pages. For hand-maintained pages, edit the distributable HTML. For generated pages, edit the corresponding `source/` and rebuild using the commands in the topic’s source notes. Some verifiers extract the numerical kernel from the page. Others run independent checks and inspect the distributable page’s structure.

```bash
# One topic, no npm install required
node topics/heat-equation/source/verify.cjs

# Mathematical verification for every topic
node scripts/verify.mjs --math

# Catalog, math, and generated builds, using Node.js and Python 3
node scripts/verify.mjs

# Browser checks, with a one-time Chromium setup
npm ci
npx playwright install chromium
npm run test:browser
```

CI uses Node.js 24 and Python 3.12. On Linux, install missing Chromium system dependencies with `npx playwright install --with-deps chromium`. Set `CHROME_EXECUTABLE` to use a locally installed Chromium. Failed checks return a non-zero exit code. [GitHub Actions workflow](.github/workflows/verify-topic-math.yml)

| What to verify | Method | Examples |
| --- | --- | --- |
| Consistency of formulas | Check boundaries, initial data, sampled residuals, identities, or an independent closed form | [Bessel zeros on the disk](topics/circle-drum/source/verify.cjs) · [Half-line reflection and heat balance](topics/heat-reflection-duhamel/source/verify.cjs) |
| Convergence | Fix the model and final time. Change the mesh and record error and the fitted slope. | [Stability and dispersion](topics/numerical-schemes/source/verify.cjs) · [Weak solutions and Galerkin](topics/weak-solutions-sobolev/source/verify.cjs) |
| Conservation or dissipation | Track measurements from the same initial condition and account for boundary flux first | [Damped-string energy](topics/damped-wave/source/verify.cjs) · [KdV invariants](topics/kdv-soliton/source/verify.cjs) |
| Distributable pages | Validate catalog entries and generated builds. Load lessons in offline Chromium and exercise representative interactions. | [Scripts](scripts/) · [CI configuration](.github/workflows/verify-topic-math.yml) |

Each test covers the domains, inputs, and grids specified by its script. A pass means those inputs meet the stated assertions and tolerances. When citing a result, include the assumptions, the scheme’s stability region, and the reference accuracy. In the Gray–Scott lesson, the schematic diagram helps readers navigate parameter choices. The example patterns come from time evolution under the selected parameters.

### Interpreting the readouts

| Label | How to read it |
| --- | --- |
| Analytic solution | Derived from a closed form, series, or integral. A plotted evaluation can include a finite series cutoff or numerical quadrature, as in the sourced half-line solution. |
| Numerical solution | Computed on a specified mesh and time step. Refine the mesh at a fixed final time to isolate step-size effects from the time evolution. |
| Residual | The discrepancy from substituting the current approximation into an equation. In the Laplace iteration lesson, the residual is for the grid equation, while the distance to the continuous solution also includes discretization error. |
| Reference or schematic | Theoretical stability bounds, guide slopes, and schematic diagrams help interpret the measured values. Record the actual error, final time, and parameter range when comparing runs. |

### Repository layout

```text
index.html                           Catalog, categories, and search
topics/<slug>/index.html             Downloadable interactive lesson
topics/<slug>/README.md              Model, controls, methods, and scope
topics/<slug>/source/README.md       Source, build, and verification notes
topics/<slug>/source/verify.cjs      Entry point for Node.js checks
docs/experiments/                   Browser captures, readouts, and capture script
scripts/                            Catalog, build, and browser checks
.github/workflows/                  GitHub Actions
```

## Contributing

- Put the distributable `index.html`, a `preview.png`, topic notes, and `source/verify.cjs` in `topics/<slug>/`. Use a stable lowercase slug with hyphens. For generated lessons, commit the template, build configuration, and generated page together.
- Register the lesson in the root catalog and update both topic indexes, counts, and the category counts in the original hero artwork. Prefer actual browser captures and record their reproduction settings.
- Document the domain and dimension, equation and sign conventions, initial and boundary conditions, grid and time step, and reference solution and error norm. Label controls, axes, colors, and live measurements.
- Include an independently reproducible check, such as a boundary condition, closed form, mesh refinement, or mass or energy balance. Explain how the tolerance relates to truncation, reference accuracy, or floating-point precision.
- Exercise links, keyboard input, mobile layout, and offline loading from a single file and from an HTTP subpath. Run the math, build, and browser checks before sending changes.

## References

- Course materials on characteristics, waves, diffusion, and elliptic equations. [MIT OpenCourseWare 18.303 · Linear Partial Differential Equations](https://ocw.mit.edu/courses/18-303-linear-partial-differential-equations-fall-2006/)
- Reference properties and zeros of the Bessel functions used for circular membrane modes. [NIST DLMF §10.21 · Zeros](https://dlmf.nist.gov/10.21)
- Numerical interpolation, time stepping, PDE discretization, and iterative methods. [Driscoll & Braun · Fundamentals of Numerical Computation](https://fncbook.com/)
- Riemann problems, entropy solutions, and finite-volume fluxes for scalar equations and systems. [Ketcheson, LeVeque & del Razo · Riemann Problems and Jupyter Solutions](https://www.clawpack.org/riemann_book/html/Index.html)
- Front position corrections for critical tails in Fisher–KPP. The lesson uses this 2025 result to distinguish the minimum asymptotic speed from the logarithmic shift. [Alfaro, Giletti & Xiao · The Bramson correction in the Fisher–KPP equation — from delay to advance](https://doi.org/10.1007/s00208-025-03231-5)
- Practical context for classical iteration and preconditioning in large sparse systems. [PETSc · KSP manual](https://petsc.org/release/manual/ksp/)

## License

Original project material is released under the [MIT license](LICENSE). Bundled dependencies retain their own terms.

| Dependency | Use | License |
| --- | --- | --- |
| MathJax 3.2.2 | Embedded formula runtime in the damped string and Maxwell–Euler lessons | Apache-2.0 · [Damped string](topics/damped-wave/source/mathjax/LICENSE) · [Maxwell–Euler](topics/maxwell-euler/source/mathjax/LICENSE) |
| KaTeX 0.16.9 | Hopf formulas and build-time MathML rendering for rectangles and cuboids and power series | [MIT](topics/hopf-maximum-principle/source/vendor/KATEX-LICENSE.txt) |
| Three.js r128 | Interactive 3D in the Hopf lesson | [MIT](topics/hopf-maximum-principle/source/vendor/THREE-LICENSE.txt) |
| Three.js r160 and OrbitControls | Interactive 3D in the rectangles and cuboids lesson | [MIT](topics/laplace-rectangles-cuboids/source/vendor/THREE-LICENSE.txt) |
