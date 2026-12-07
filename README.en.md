<div align="center">

<img src="docs/assets/logo.svg" width="96" alt="PDE Visualization">

# PDE Visualization

**Every animation comes with a numerical check you can rerun.**

Single-file interactive lessons · 21 topics in 6 categories · Simulations, proof sketches and numerical verification on one page · Per-topic CI

[简体中文](README.md) · **English**

[![Live Site](https://img.shields.io/badge/online-GitHub%20Pages-2f6fb0)](https://felixjiashengfu.github.io/pde-visualization/)
[![Topics](https://img.shields.io/badge/topics-21-2f6fb0)](#topic-index)
[![Categories](https://img.shields.io/badge/categories-6-2f6fb0)](#topic-index)
[![License](https://img.shields.io/badge/license-MIT-2f6fb0)](LICENSE)
[![verify-topic-math](https://github.com/FelixJiashengFu/pde-visualization/actions/workflows/verify-topic-math.yml/badge.svg)](https://github.com/FelixJiashengFu/pde-visualization/actions/workflows/verify-topic-math.yml)
![Offline](https://img.shields.io/badge/offline-19%20%2F%2021-2f9d7f)
![Runtime](https://img.shields.io/badge/runtime-any%20modern%20browser-2f9d7f)

[Live Catalog](https://felixjiashengfu.github.io/pde-visualization/) · [Gallery](#gallery) · [Topic Index](#topic-index) · [Quick Start](#quick-start) · [How It Works](#how-it-works) · [Verification](#verification) · [Adding a Topic](#adding-a-topic) · [License](#license)

<img src="docs/assets/hero-preview.svg" width="880" alt="PDE Visualization showcase: a single-file offline topic page (Fourier partial sums and the Gibbs overshoot) on the left; the catalog of 21 topics in 6 categories, per-topic numerical verification and a KdV soliton on the right">

<sub>Left: a single-file topic page — drag the number of terms N and the Gibbs overshoot and coefficient decay update with it. Right: the category catalog, per-topic CI checks and a KdV soliton. Every curve in this figure is computed from its formula.</sub>

</div>

---

## Overview

**PDE Visualization** turns the core material of a partial differential equations course into **self-contained interactive web pages**. The equation, initial and boundary conditions, a live simulation, the proof idea and the numerical approximation sit on one page; change a parameter and both the plots and the explanatory text update. As in [NMR-Graph](https://github.com/FelixJiashengFu/NMR-Graph), the root [catalog](index.html) handles categories and navigation, and each topic lives in its own `topics/<slug>/` folder. The pages themselves are written in Chinese.

| How you want to use it | Entry point | Requirements |
| --- | --- | --- |
| **Browse the lessons** | [Online catalog](https://felixjiashengfu.github.io/pde-visualization/) ([local `index.html`](index.html)) | Any modern browser; most single `index.html` files work fully offline |
| **Look up equations, conditions and scope** | Each topic's `README.md` (the "Notes" column of the [Topic Index](#topic-index)) | States the equation, domain, initial/boundary conditions, parameters, method and how it is verified |
| **Rerun the numerical checks** | `topics/<slug>/source/` | Node ≥ 18; a few topics add Python / Deno scripts, see their source notes |

Three non-negotiable principles:

- **Every page opens on its own**: each topic page is one self-contained `index.html` that does not depend on files from other topics; the topics that need network access say so on their catalog card and in their notes.
- **Claims are recomputed**: exact solutions, convergence orders, stability bounds and conserved quantities are recomputed independently by the scripts in `source/`; every topic has a `source/verify.cjs`, and CI reruns them topic by topic on every push to `main` and on every pull request.
- **Layers are labelled**: rigorous proofs, exact solutions, numerical approximations and teaching sketches are kept apart; a sketch is never presented as a quantitative result (the Turing topic's `(F,k)` phase diagram, for example, is marked as a teaching sketch).

---

## Gallery

<table>
  <tr>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/circle-drum/">
        <img src="topics/circle-drum/preview.png" alt="Circular drum: Bessel modes and nodal lines">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/circle-drum/">Circular drum: Bessel modes</a></b> · 22/22 checks</sub>
    </td>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/turing-patterns/">
        <img src="topics/turing-patterns/preview.png" alt="Turing patterns: Gray–Scott reaction–diffusion">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/turing-patterns/">Turing patterns: Gray–Scott</a></b> · 37/37 checks</sub>
    </td>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/">
        <img src="topics/kdv-soliton/preview.png" alt="KdV solitons and two-soliton collision">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/">KdV solitons and collisions</a></b> · 28/28 checks</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/laplace-rectangles-cuboids/">
        <img src="topics/laplace-rectangles-cuboids/preview.png" alt="Harmonic functions on rectangles and cuboids">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/laplace-rectangles-cuboids/">Harmonic functions: rectangles & cuboids</a></b> · Strauss 6.1–6.2</sub>
    </td>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/hopf-maximum-principle/">
        <img src="topics/hopf-maximum-principle/preview.png" alt="Hopf maximum principle">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/hopf-maximum-principle/">Hopf maximum principle</a></b> · 3D boundary-point lemma</sub>
    </td>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/wave-huygens/">
        <img src="topics/wave-huygens/preview.png" alt="2D and 3D waves: Huygens' principle">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/wave-huygens/">Huygens' principle and wave tails</a></b> · 28/28 checks</sub>
    </td>
  </tr>
</table>

---

## Topic Index

The repository holds **21 topics**, grouped into 6 categories by their main teaching theme (cross-category aspects are noted in each topic's notes). The "Checks" column is the number of checks in the topic's `source/verify.cjs`, which CI reruns every time; 🌐 marks a topic that needs network access on first load for external libraries or fonts.

### Hyperbolic · Waves and Vibration (6)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **String with friction damping** | `u_tt = a²u_xx − cu_t + f`; vibration, energy decay, uniqueness and stability | 23/23 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/damped-wave/) · [Notes](topics/damped-wave/README.md) |
| **Maxwell and Euler systems** | Electromagnetic and acoustic waves, nonlinear conservation laws; FDTD dielectric slab, HLL shock tube, 17 experiments | 51/51 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/maxwell-euler/) · [Notes](topics/maxwell-euler/README.md) |
| **Wave equation: d'Alembert and characteristics** | `u_tt = c²u_xx`; travelling-wave split, domain of dependence, reflections on a finite string, energy conservation | 12/12 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/wave-dalembert/) · [Notes](topics/wave-dalembert/README.md) |
| **Circular drum: Bessel modes and nodal lines** | `uₜₜ = c²Δu` on the unit disk; `J_m` zeros, nodal circles and diameters, frequency ratios | 22/22 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/circle-drum/) · [Notes](topics/circle-drum/README.md) |
| **First-order equations and characteristics** | `uₜ + c uₓ = f`; variable coefficients, shock time `t*`, Rankine–Hugoniot speed, Lax entropy condition | 20/20 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/first-order-characteristics/) · [Notes](topics/first-order-characteristics/README.md) |
| **Waves in 2D and 3D: Huygens' principle** | `u = f(r − ct)/r`; the 2D tail, clean passage in 3D, CFL bound and energy | 28/28 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/wave-huygens/) · [Notes](topics/wave-huygens/README.md) |

### Parabolic · Heat and Diffusion (3)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **Heat equation: separation, heat kernel, stability** | `u_t = k u_xx`; mode decay, heat-kernel convolution and infinite propagation speed, explicit scheme `r ≤ ½` | 15/15 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/heat-equation/) · [Notes](topics/heat-equation/README.md) |
| **Fisher–KPP reaction–diffusion** | `uₜ = Duₓₓ + ru(1−u)`; travelling fronts, `c* = 2√(Dr)`, measured front speed, maximum principle | 28/28 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/fisher-kpp/) · [Notes](topics/fisher-kpp/README.md) |
| **Half-line and sourced diffusion: reflection and Duhamel's principle** | `u_t = u_xx + f` on `x>0`; odd / even extension for Dirichlet / Neumann ends, slicing a source into initial data, checked against Crank–Nicolson at `O(h²)` | 34/34 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/heat-reflection-duhamel/) · [Notes](topics/heat-reflection-duhamel/README.md) |

### Elliptic · Potentials and Equilibrium (5)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **Harmonic functions: rectangles and cuboids** 🌐 | `Δu = 0`; Strauss 6.1–6.2, separation of variables, decay of boundary modes, maximum principle; loads Three.js and MathJax online | Boundary conditions, fourth-order residual, structure | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-rectangles-cuboids/) · [Notes](topics/laplace-rectangles-cuboids/README.md) |
| **Harmonic functions: from boundary to interior** | `Δu = 0`; Poisson formula, mean-value property, strong maximum principle, Green's identities and energy | 15/15 + local browser check | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/harmonic-functions/) · [Notes](topics/harmonic-functions/README.md) |
| **Hopf maximum principle** | `Δu ≥ 0`; boundary-point lemma, barrier functions, outward normal derivative | 10/10 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/hopf-maximum-principle/) · [Notes](topics/hopf-maximum-principle/README.md) |
| **Poisson equation: fundamental solution, Green's functions, images** | `Δu = f`; images for half-plane / disk / ball, series Green's function on a rectangle, five-point scheme `O(h²)` | 36/36 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/poisson-green/) · [Notes](topics/poisson-green/README.md) |
| **Weak solutions and Sobolev spaces** | `−u'' = f`; weak derivatives, weak form, Lax–Milgram, Galerkin FEM orders `O(h)`/`O(h²)`, Poincaré constant | 15/15 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/weak-solutions-sobolev/) · [Notes](topics/weak-solutions-sobolev/README.md) |

### Nonlinear and Coupled (3)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **Burgers' equation: shocks and viscous smoothing** | `uₜ + uuₓ = νuₓₓ`; crossing characteristics, Cole–Hopf shock, finite-volume grid convergence | 23/23 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/burgers-equation/) · [Notes](topics/burgers-equation/README.md) |
| **KdV: solitons and two-soliton collisions** | `uₜ + 6uuₓ + uₓₓₓ = 0`; single soliton, Hirota two-soliton, phase shift, conserved quantities | 28/28 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/) · [Notes](topics/kdv-soliton/README.md) |
| **Turing patterns: Gray–Scott** | Two-species linear instability, dispersion relation, `(F,k)` phase diagram (teaching sketch), 2D patterns | 37/37 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/turing-patterns/) · [Notes](topics/turing-patterns/README.md) |

### Analysis Tools · Series and Convergence (2)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **Power series: same radius** 🌐 | `Σaₙzⁿ`, its termwise integral and derivative share one radius; ratio test; ink-wash style, loads MathJax and fonts online | 27/27 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/power-series-radius/) · [Notes](topics/power-series-radius/README.md) |
| **Fourier series: partial sums and Gibbs** | Sine / cosine / full series and extensions; Gibbs overshoot, Fejér means, coefficient decay vs smoothness, Parseval | 13/13 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/fourier-series/) · [Notes](topics/fourier-series/README.md) |

### Numerical Methods · Stability and Solvers (2)

| Topic | Equation and content | Checks | Links |
| --- | --- | --- | --- |
| **Stability and dispersion** | `\|G(θ)\| ≤ 1`; FTCS, upwind, centred, Lax–Wendroff, Crank–Nicolson, wave schemes and numerical phase speed | 33/33 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/numerical-schemes/) · [Notes](topics/numerical-schemes/README.md) |
| **Iterative solvers for Laplace** | Five-point scheme; `ρ_J = cos πh`, `ρ_GS = ρ_J²`, optimal SOR `ω`, convergence curves and grid dependence | 27/27 | [Page](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-iterative/) · [Notes](topics/laplace-iterative/README.md) |

---

## Quick Start

### Option 1: read online (nothing to install)

Open **[felixjiashengfu.github.io/pde-visualization](https://felixjiashengfu.github.io/pde-visualization/)** and pick a category. Key explanations are always visible: symbols come with readings, plots explain their colours, axes and units, and a status line follows the parameters.

### Option 2: use offline

```bash
git clone https://github.com/FelixJiashengFu/pde-visualization.git
cd pde-visualization
# open index.html, or any topics/<slug>/index.html, in your browser
```

A single topic's `index.html` can also be sent on its own and opened with a double-click (except the two 🌐 topics).

### Option 3: rerun the checks

```bash
node topics/heat-equation/source/verify.cjs        # one topic

# every topic, the same scripts CI runs; the last command returns non-zero if any topic fails
fail=0; for f in topics/*/source/verify.cjs; do node "$f" || { echo "FAIL $f"; fail=1; }; done; [ "$fail" -eq 0 ]
```

The same sweep in Windows PowerShell:

```powershell
$fail = 0; Get-ChildItem topics/*/source/verify.cjs | ForEach-Object { node $_.FullName; if ($LASTEXITCODE) { "FAIL $_"; $fail = 1 } }; "fail=$fail"
```

---

## How It Works

```mermaid
flowchart LR
    T["<b>Topic content</b><br/>equation · domain · conditions<br/>theorems and proof ideas"] --> K["<b>Numerical kernel</b><br/>pure math functions<br/>no DOM access"]
    K --> V{"<b>source/ checks</b><br/>exact solutions · orders · stability<br/>conserved quantities · single-file structure"}
    V -- "pass" --> P["<b>Single-file index.html</b><br/>interactive simulation + annotations<br/>works offline"]
    V -- "every push" --> C["<b>GitHub Actions</b><br/>verify-topic-math<br/>reruns each topic"]
    P --> I["<b>Root index.html</b><br/>6-category catalog"]
```

---

## Verification

Each topic's `source/` folder holds checks that can be rerun on their own; the results are recomputed from the same numerical kernel the page uses, not copied from the page text. The [`verify-topic-math`](.github/workflows/verify-topic-math.yml) workflow runs every `topics/*/source/verify.cjs` (each topic has one) on every push to `main` and every pull request, and any failing check turns CI red.

| What is checked | Typical content | Examples |
| --- | --- | --- |
| **Exact solutions and identities** | Residual of the exact solution in the equation, series coefficients, zeros of special functions | Bessel `J_m` zeros and drum frequency ratios, Hirota two-soliton, Poisson formula |
| **Convergence orders and stability bounds** | Error slopes under grid refinement, amplification factor `\|G(θ)\|`, CFL and `r ≤ ½` | Galerkin `O(h)`/`O(h²)`, five-point `O(h²)`, optimal SOR `ω` |
| **Conserved quantities and monotonicity** | Energy, mass and momentum over time, maximum principles | Energy decay of the damped string, KdV invariants, Fisher–KPP front speed |
| **Single-file structure** | No external resources, every experiment has a canvas and status line, kernel never touches the DOM, bundled libraries carry their full license text | The last few checks of most `verify.cjs` scripts |
| **Catalog consistency** | Card count in the root catalog and every topic, category and offline count written into both READMEs and the hero image | The last two checks of the Burgers topic's `verify.cjs` |

<details>
<summary><b>Verification scripts and check counts per topic</b></summary>

| Topic | Checks | Script |
| --- | --- | --- |
| String with friction damping | 23/23 | [`verify.cjs`](topics/damped-wave/source/verify.cjs) |
| Maxwell and Euler systems | 51/51 | [`verify.cjs`](topics/maxwell-euler/source/verify.cjs) |
| Wave equation: d'Alembert | 12/12 | [`verify.cjs`](topics/wave-dalembert/source/verify.cjs) |
| Circular drum | 22/22 | [`source/README.md`](topics/circle-drum/source/README.md) |
| First-order characteristics | 20/20 | [`source/README.md`](topics/first-order-characteristics/source/README.md) |
| Huygens in 2D and 3D | 28/28 | [`source/README.md`](topics/wave-huygens/source/README.md) |
| Heat equation | 15/15 | [`verify.cjs`](topics/heat-equation/source/verify.cjs) |
| Fisher–KPP | 28/28 | [`source/README.md`](topics/fisher-kpp/source/README.md) |
| Half-line and sourced diffusion | 34/34 | [`source/README.md`](topics/heat-reflection-duhamel/source/README.md) |
| Harmonic functions: rectangles and cuboids | Syntax, boundary conditions, fourth-order residual, page structure | [`verify.cjs`](topics/laplace-rectangles-cuboids/source/verify.cjs) |
| Harmonic functions: boundary to interior | 15/15 + local browser check | [`verify.cjs`](topics/harmonic-functions/source/verify.cjs) |
| Hopf maximum principle | 10/10 | [`verify.cjs`](topics/hopf-maximum-principle/source/verify.cjs) |
| Poisson equation and Green's functions | 36/36 | [`source/README.md`](topics/poisson-green/source/README.md) |
| Weak solutions and Sobolev spaces | 15/15 | [`source/README.md`](topics/weak-solutions-sobolev/source/README.md) |
| Burgers' equation | 23/23 | [`verify.cjs`](topics/burgers-equation/source/verify.cjs) |
| KdV solitons | 28/28 | [`source/README.md`](topics/kdv-soliton/source/README.md) |
| Turing patterns | 37/37 | [`source/README.md`](topics/turing-patterns/source/README.md) |
| Power series: same radius | 27/27 | [`verify.cjs`](topics/power-series-radius/source/verify.cjs) |
| Fourier series | 13/13 | [`verify.cjs`](topics/fourier-series/source/verify.cjs) |
| Stability and dispersion | 33/33 | [`source/README.md`](topics/numerical-schemes/source/README.md) |
| Iterative solvers for Laplace | 27/27 | [`source/README.md`](topics/laplace-iterative/source/README.md) |

For the damped string, Maxwell–Euler and harmonic functions (boundary to interior) topics, `verify.cjs` is the CI entry point: it calls the existing scripts in `source/tests/` and adds single-file structure, license and catalog checks. The harmonic-functions browser check (`tests/browser.cjs`) needs Playwright and runs locally only. The Hopf maximum principle topic has no numerical PDE solver; its `verify.cjs` checks the barrier function's closed forms against a 3D finite-difference Laplacian and the radial formula, and tests each inequality used in the proof.

</details>

---

## Adding a Topic

1. **Folder**: create a short, stable, lowercase folder under `topics/`, such as `topics/heat-equation/`.
2. **Single file**: put the standalone page in that folder's `index.html`; keep source, images and data in the topic's own `source/`, never depending on another topic's files. If the page loads an external library, say so on its catalog card and in its notes.
3. **Notes**: the topic's `README.md` states the equation, domain, initial/boundary conditions, interactive parameters, numerical method, scope and how it is verified, separating exact results, numerical approximations and teaching sketches.
4. **Checks**: write rerunnable math and structure checks in `source/verify.cjs` so CI picks them up.
5. **Register**: add a card in the matching category of the root `index.html`, and update the topic index, gallery (if suitable), badges and counts in both READMEs, plus the category counts in `docs/assets/hero-preview.svg`. If any of these is missed, the Burgers topic's catalog-consistency check turns CI red.
6. **Page style**: give Chinese annotations, readings and conditions for the mathematical symbols; explain colours, axes and units on every plot and keep a status line that follows the parameters; keep key explanations visible.

<details>
<summary><b>Repository layout</b></summary>

```text
pde-visualization/
├── index.html                          catalog of all topics (6 categories, 21 topics)
├── README.md / README.en.md            Chinese and English readme
├── LICENSE                             MIT license
├── docs/assets/                        logo.svg and the hero-preview.svg showcase
├── .github/workflows/
│   └── verify-topic-math.yml           runs source/verify.cjs for each topic
└── topics/<slug>/                      one folder per topic, all with the same shape:
    ├── index.html                      single-file interactive page
    ├── preview.png                     preview image
    ├── README.md                       equation, conditions, parameters, method, scope
    └── source/                         numerical kernel, build and verification scripts
```

</details>

---

## License

The topic pages, numerical kernels, verification scripts, documentation and figures in this repository are released under the [MIT License](LICENSE).

Third-party libraries bundled with some topics keep their own licenses and are not covered by the MIT grant above:

| Library | Topic | License |
| --- | --- | --- |
| [MathJax](https://github.com/mathjax/MathJax) 3.2.2 | `damped-wave`, `maxwell-euler` (`source/mathjax/`, inlined into `index.html`) | Apache-2.0, see `source/mathjax/LICENSE` in [`damped-wave`](topics/damped-wave/source/mathjax/LICENSE) · [`maxwell-euler`](topics/maxwell-euler/source/mathjax/LICENSE) |
| [KaTeX](https://github.com/KaTeX/KaTeX) 0.16.9 | `hopf-maximum-principle` (`source/vendor/`) | MIT, see [`KATEX-LICENSE.txt`](topics/hopf-maximum-principle/source/vendor/KATEX-LICENSE.txt) |
| [Three.js](https://github.com/mrdoob/three.js) r128 | `hopf-maximum-principle` (`source/vendor/`) | MIT, see [`THREE-LICENSE.txt`](topics/hopf-maximum-principle/source/vendor/THREE-LICENSE.txt) |

Single-file topic pages get downloaded and passed around on their own, so the build scripts also write the full text of each license into a comment in front of the inlined library in `index.html`, and each topic's `verify.cjs` checks that the text is still there.

The two 🌐 topics load Three.js, MathJax and web fonts from CDNs at run time; those files are not distributed with this repository.
