---
title: 'Environmental Intelligence: from measurement to decision'
date: 2026-10-22 17:40:00
tags:
  - SeminarNotes
  - environmental sensing
  - sensors
  - Nature Sensors
categories:
  - keeplearning
  - seminars
disqusId: seminar_20261022
toc: true
widgets:
  - position: left
    type: profile
    author: Sai (Emily) Peng
    author_title: Researcher
    location: Bruges, Belgium
    avatar: /img/avatar.png
    avatar_rounded: true
    follow_link: https://github.com/EmilyPeng2017
    social_links:
      Github:
        icon: fab fa-github
        url: https://github.com/EmilyPeng2017
      Email:
        icon: fas fa-envelope
        url: mailto:emily.peng0627@gmail.com
      LinkedIn:
        icon: fab fa-linkedin
        url: https://www.linkedin.com/in/sai-emily-peng/
      ResearchGate:
        icon: fab fa-researchgate
        url: https://www.researchgate.net/profile/Sai-Peng
      GoogleScholar:
        icon: fab fa-google
        url: https://scholar.google.com/citations?user=I-YA-aMAAAAJ&hl=en
  - position: left
    type: toc
    index: true
    collapsed: true
    depth: 3
  - position: left
    type: recent_posts
  - position: left
    type: archives
  - position: left
    type: tags
    order_by: name
    show_count: true
---
<!-- toc -->

> Notes from an online seminar on Environmental Intelligence (EI): how environmental sensing turns measurements into decisions, with examples from recent sensor papers and an editor's view on what makes a sensing paper stand out.

<!-- more -->

## Seminar information
- **Presenter:** Giovanni Maria Matrone
- **Date:** 2026-10-22
- **Format:** Online seminar
- **Topic keywords:** environmental sensing, environmental intelligence, multiscale monitoring, sensor deployment, scientific publishing

## 1. The EI framework: from measurement to decision
EI is presented as a **recurring** framework that translates data into potential actions:

1. **Question** – start from a decision-relevant question
2. **Observation** – sense / measure what the question needs
3. **Interpretation** – turn data into meaning (models, analysis)
4. **Decision** – act or recommend an action
5. **Verification** – check the outcome, which feeds back into a new question

Two layers run across the whole chain:
- **Requirements** (top-down): the question decides what is worth measuring, and with what accuracy, resolution and coverage.
- **Uncertainty** (bottom-up): it accumulates from sensor to model to interpretation, and the decision inherits all of it.

## 2. Measuring across length and time scales
No single platform is enough. Three complementary layers:
- **Satellites** – wide coverage, coarser resolution
- **Mobile platforms** – vehicles and portable stations capturing urban / landscape gradients
- **Reference stations** – fixed, high-accuracy anchors used to calibrate the others

## 3. Publication activity in environmental sensing
**Three eras of sensing (last 30 years):**
| Era | Characteristics |
|---|---|
| Traditional (pre-2000s) | Physical sample collection, static single-shot measurements |
| Expansion (2000s–2010s) | First wireless networks, higher frequency, more distributed readings |
| Intelligent (2020s–now) | Cloud-based monitoring, automated high-frequency readings |
| Future? | Open question |

**Air quality case study** (Environ. Sci.: Atmos. 2026, 6(7), 997–1012):
- 1,080 publications on air quality in 2023–2025
- Typical annual growth rate of ~15%
- The US is the most prolific country
- International collaboration rate ~22%, lower in developing regions such as Africa and South America

## 4. What environmental sensing enables now – and what is missing
| Domain | What works | Missing characteristic |
|---|---|---|
| Air & emission | Affordable networks, calibration & source attribution, satellite integration, existing infrastructure | **Intermittent events** |
| Water | Multi-parameter, selective detection, handling interferences | **Representative sampling, multi-chemical** |
| Soil & plant | Field measurement, pH + contaminants, proximal monitoring | **Scaling (organ to field)** |
| Radiation (sun) | UV damage, light pollution, PV performance | **Long-/short-term records** |
| Ecosystem | Acoustic + imaging, chemical + radiation | **Continuous, long-/short-term, prediction** |

Common thread: sensors work well *at a point and a moment*, while decisions need **continuity, coverage and scaling**.

## 5. Building a sensing system – the Amazon case
General workflow: **internal factors → external factors → building a sensor → observing across scales → connecting the dots → actions**.

Applied to the Amazon:
1. Forest influence
2. Human emissions
3. **ATTO (Amazon Tall Tower Observatory)** as a multimodal sensor
4. Observing across scales
5. Connecting the dots

**What ATTO measures**
- *Tall tower*
  - Meteorology, turbulence and energy exchange: temperature/humidity probes, wind sensors, sonic anemometers
  - Greenhouse and reactive gases: high-precision analysers with switched-height sampling, ozone, NOx and OH-reactivity
  - Aerosols (size, abundance, chemistry, optics): SMPS, MAAPs, fluorescence/bioaerosol instruments
- *RoLi*: sensors moving vertically along the tower → vertical profiles
- *On the ground*: soil, vegetation and ecosystem observations
- *Nearby (Campina)*: clouds, precipitation and atmospheric profiles

The whole site acts as one sensor spanning ground, canopy and atmosphere.

## 6. Foundations for EI – three cases from *Nature Sensors*

### ① Measuring beyond the state of the art
**ML-designed bifunctional nanoprobes for self-calibrated tracking of nanoplastics**
(Yan, N. et al. *Nat. Sens.* 1, 878–890 (2026))
- Fluorescent (AIE) nanoparticles carrying a metal tag (Pt, Fe, Pd, Au, Zn)
- Four-dimensional quantitative framework linking **fluorescence, metal, time and concentration**: fluorescence tells *where*, the metal signal tells *how much*
- >90% recovery in complex matrices
- Reveals higher cellular uptake, long-term retention and transgenerational transfer of nanoplastics – beyond what fluorescence alone could show

### ② Continuous and reliable monitoring
**Field-deployable full-range underwater pH sensor using a polyprotic SERS probe**
(Zhang, Z. et al. *Nat. Sens.* 1, 788–798 (2026))
- Electrode-based pH sensors suffer from drift, corrosion and narrow ranges, especially at extreme pH and high salinity
- Fibre-optic SERS probe: a polyprotic molecule on gold changes its Raman fingerprint with protonation state → optical readout over pH 0–14
- Error < 0.2 pH units, salt tolerance up to 1 M NaCl
- Rapid reversibility (response ~1 min) and photostability
- Deployed by ROV at depths up to 10 m in seawater and groundwater

### ③ Extracting and processing information
**In-sensor wireless computing for intelligent remote sensing**
(Wang, Y. et al. *Nat. Sens.* 1, 425–435 (2026))
- Satellites collect far more image data than the downlink can carry
- Optical compressive sensing: lens + microlens array perform a Fourier transform; the photoconductor array records spatial frequencies instead of pixels
- Frequency-division multiplexing encodes the signals for direct wireless transmission
- Accuracy comparable to full-size images, with transmission latency reduced by up to **96.8%**

## 7. An editor's perspective: what we ask for
- Is the sensing paradigm **novel**?
- Is the measurement **trustworthy**?
- Does it work under **relevant conditions**?
- Can the system be **deployed**? Is it **scalable**?
- Does the sensor increase our understanding of a **physical phenomenon**?
- Does it resolve an important **environmental question**?
- By linking different standard acquisitions, does the framework uniquely provide **unexplored understanding**?

> Take-home: a better sensor is not enough. A strong sensing paper carries the device all the way to new insight or a decision – closing the loop of the EI framework.

## Questions worth asking
- How is uncertainty communicated to decision-makers in practice?
- For intermittent events, is the bottleneck sampling frequency, spatial density, or detection/triggering logic?
- How do ATTO-level insights transfer to low-cost networks in under-sampled regions?
- For the SERS pH probe, what limits long-term field deployment – biofouling of the gold surface?
- How do editors weigh *novel* against *trustworthy* when field validation is limited?

## Personal reflections
This is the first time I have attended a seminar which was held by Nature editors. I think I learned a lot about how to write a good paper, how to make your points attractive and convincing, and how to make your research more impactful. I also learned a lot about environmental sensing, which is a very interesting topic. I think it is very important to have a good understanding of the environmental issues we are facing, and how we can use technology to monitor and mitigate them.

Hope in the future, I can also contribute to this field and make a difference.
## References
1. Yan, N., Wong, T.Y., Xie, M. et al. *Nat. Sens.* 1, 878–890 (2026).
2. Zhang, Z., Chen, Y., Wu, Y. et al. *Nat. Sens.* 1, 788–798 (2026).
3. Wang, Y., Yang, Y., Yang, N. et al. *Nat. Sens.* 1, 425–435 (2026).
4. Rouet-Leduc, B., Hulbert, C. *Nat. Commun.* 15, 3801 (2024).
5. Wang, Y., Jang, H.J., Topel, M. et al. *Nat. Water* 3, 1187–1197 (2025).
6. Feng, J., Sun, S., Hu, H. et al. *Nat. Commun.* 17, 9410 (2026).
7. Jiang, H., Yao, L., Qin, J. et al. *Nat. Clim. Chang.* 16, 566–574 (2026).
8. Aguirre-Gutiérrez, J., Cortes, I., Nunes, M.H. et al. *Nat. Rev. Biodivers.* 2.
9. *Environ. Sci.: Atmos.* 6(7), 997–1012 (2026).
