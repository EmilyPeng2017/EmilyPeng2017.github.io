---
title: Paper Reading Notes — Ground Reaction Forces from Earables (WalkEar & ImpactEar)
date: 2026-12-22 11:30:00
tags:
  - ReadingNotes
  - Earables
  - Gait
  - GroundReactionForce
  - IMU
categories:
  - readings
  - paper_notes
toc: true
---
<!-- toc -->

> These two papers are part of a series of works by Stuchbury-Wass et al. on using earable IMUs to estimate gait parameters and ground reaction forces (GRFs). The first paper, WalkEar (PerCom 2025), focuses on holistic gait monitoring, while the second paper, ImpactEar (IMWUT 2026), extends the approach to estimate GRFs across multiple activities.

<!-- more -->

## At a glance
| | Paper 1 | Paper 2 |
|---|---|---|
| **Title** | WalkEar: Holistic Gait Monitoring using Earables | ImpactEar: Cross Activity Ground Reaction Force Estimation using Earable IMUs |
| **Authors** | J. Stuchbury-Wass, Y. Liu, K.-J. Butkow, J. Carter, Q. Yang, M. Ciliberto, E. Preatoni, D. Ma, C. Mascolo | J. Stuchbury-Wass, M. Ciliberto, Q. Yang, K.-J. Butkow, Y. Liu, T. Röddiger, E. Preatoni, D. Ma, C. Mascolo |
| **Venue / year** | IEEE PerCom 2025 | Proc. ACM IMWUT (UbiComp), Vol. 10, No. 3, 2026 |
| **Problem** | Wearable gait tools measure only a few parameters; no holistic walking gait tracking from everyday devices | Earable GRF estimation so far covers a single activity (walking *or* running), never several |
| **Approach** | Detect gait events from earbud IMUs, derive temporal/spatial parameters, and estimate kinetic values (Gaussian-process regression) and the vertical GRF curve (gradient-boosting regression) | Treat the head as a proxy for the body's centre of mass; bilateral earable IMUs + a lightweight encoder–decoder estimate left/right GRF curves for walking, running and jumping |
| **Data / setup** | 13 participants; custom earphones with 6-axis IMUs; instrumented treadmill + force plates; >18,000 steps | 30 participants; OpenEarable v1.4 (BMX160 IMU, 50 Hz); Bertec instrumented treadmill + Kistler force plates; public dataset ImpactEarDS |
| **Key result** | MAPE 5.1% (spatio-temporal), 2.0% (kinetic); vGRF NRMSE 5.3% | GRF NRMSE 8.6%; 9.5 ms latency on a phone |
| **Link** | [doi:10.1109/PerCom64205.2025.00029](https://doi.org/10.1109/PerCom64205.2025.00029) | [doi:10.1145/3831649](https://doi.org/10.1145/3831649) |

## Paper notes

### 1. WalkEar: Holistic Gait Monitoring using Earables (PerCom 2025)
**In one sentence:** WalkEar uses earbud IMUs to detect gait events and simultaneously measure temporal, spatial and kinetic gait parameters, as well as their left–right asymmetries.

#### Problem & motivation
- Existing wearable gait systems fail to offer a comprehensive view of an individual's gait traits when their pathology is unknown or changing, or a general assessment is required.
- Shoe-, ankle-, leg- and hip-mounted IMUs are not widely available, are expensive single-purpose devices, and can be uncomfortable or socially awkward to wear.
- Smartwatches are everyday devices, but arm swing strongly interferes with the gait signal.
- Earbuds are a good alternative: people already wear them, there are two of them placed centrally and symmetrically (one per side), and the head is very stable during walking.
- Earlier earable work only estimated temporal parameters (e.g., EarGait). WalkEar is the first to estimate kinetic parameters and the full vGRF curve from earbuds.


#### Method / system

<div style="text-align: center;">
  <img src="/img/blogs/20261222/walkear_workflow.png" alt="WalkEar workflow: earbud IMU pre-processing, gait segmentation into steps, then temporal, spatial, kinetic and vGRF-curve branches, and left–right asymmetry" width="760" style="max-width: 100%; height: auto;">
  <p><em>WalkEar workflow (redrawn from Fig. 3 of the paper).</em></p>
</div>

#### Experiments
- **Dataset / participants:** 13 healthy participants (9 male, 4 female; mean age 29, mean weight 73 kg), all in running shoes. 130 min of treadmill data plus 39 min of force-plate data, over 18,000 steps.
- **Setup / hardware:** 3D-printed earbuds with an MPU6050 6-axis IMU. 5 min walking at 3 km/h and 5 min at 5 km/h on a Bertec instrumented treadmill (1000 Hz), then 3 min of free walking over 4 floor force plates. Vertical displacement ground truth came from a Qualisys motion-capture system.
- **Metrics:** MAE and MAPE for the gait parameters, symmetry index for asymmetry, NRMSE and correlation for the vGRF curve.
- **Validation:** mostly leave-one-subject-out (LOSO), so the test person is always unseen. 5-fold and per-user validation were added only to compare with related work.
- **Baselines:** reported results of earlier earable work (EarGait, the e-AR sensor studies) and EarGait re-implemented on their own dataset; IMUs on the trunk, hips and feet (Jiang et al.) for the vGRF curve.

#### Results
- **Temporal:** cadence 2.1% MAPE (about 2 steps/min), stride time 1.0%, stance time 3.1%, swing time 5.1%. Toe-off is harder to detect than heel strike.
- **Spatial:** vertical displacement error of 1.9 mm (2.7%). Without the orientation correction, the error rises to 12.2%.
- **Kinetic:** all four values below 4% MAPE (WA force 2.1%, PO force 1.3%, loading rate 3.7%, impulse 0.7%).
- **vGRF curve:** NRMSE 5.3% (LOSO), better than hip- and foot-mounted IMUs in related work.
- **Asymmetry:** the left–right direction was always correct, even for small asymmetries.
- **Robustness:**
  - Free walking on force plates: only +1.6% (temporal) and +2.1% (kinetic) MAPE compared with the treadmill.
  - Stop-and-go: +7.3% and +5.6%, with errors mostly in the first few steps.
  - Flat shoes instead of running shoes: kinetic error 3.3% vs 2.5% (tested on one participant only).
  - At 20 Hz sampling, the worst error is 9% (swing time).
  - Two earbuds are clearly better than one.
- **On a phone (iPhone 15 Pro):** 0.39 s latency per step, so it runs in real time; 12% battery in 30 min, mostly from the vGRF curve model.

#### Strengths
- One system for temporal, spatial and kinetic parameters plus asymmetry, using devices people already own.
- Strict LOSO evaluation that tests on unseen people, plus several realistic checks (free walking, stop-and-go, footwear, sampling rate, sensor drift).
- Uses both earbuds and shows they help, while each one also works on its own.
- Runs in real time on a phone.

#### Limitations & open questions
- Walking only; healthy, young participants only (13 people); no pathological gait.
- The vGRF model is described as gradient-boosting regression in Section III-D but as a "sequence-to-sequence model" in the power analysis; it's not clear which one runs on the phone.
- Kinetic parameters get worse outside the treadmill (a distribution shift), and footwear was tested on only one participant.
- Insoles are rejected as in-the-wild ground truth because their error is similar to WalkEar's own. That makes sense for absolute accuracy, but the cited study (Cramer et al., Sensors 2022) tested a **capacitive** insole (Moticon Insole3), not force-sensitive-resistor insoles, and reported bias at discrete points rather than full-curve error. Insoles could still serve as a *relative* reference outside the lab.

#### Relevance to my research
- A direct comparison point for my smart-insole work: WalkEar's kinetic values (about 2% MAPE) and vGRF curve (5.3% NRMSE) are the numbers an insole system should beat.
- Their in-the-wild problem — no portable ground truth — is exactly where a validated insole could help.
- Earbuds + insoles together could combine the head's view of whole-body motion with the foot's direct pressure measurement.

---

### 2. ImpactEar: Cross Activity Ground Reaction Force Estimation using Earable IMUs (IMWUT 2026)
**In one sentence:** ImpactEar uses a pair of earbud IMUs and one small neural network to reconstruct left- and right-foot vGRF curves across walking, running and jumping, in real time on a phone.

#### Problem & motivation
- Force plates are accurate but expensive and stuck in the lab; leg- or foot-mounted devices need special hardware.
- Wrist sensors suffer from arm swing, and earlier earable work (including WalkEar) only handled a single activity.
- Research question: can one model estimate GRFs across different activities using only a pair of earbud IMUs?
- Three challenges:
  1. GRF curves differ a lot between activities in shape, height and duration.
  2. The head moves on its own (neck rotation, posture), and while walking it mostly reflects the **sum** of both feet, so splitting left from right is hard.
  3. Earbuds and phones have limited computing resources.
- Telling the activities apart is easy (walking vs running can already be classified from earbud IMUs). The hard part is estimating the full force curve under each foot, sample by sample.

#### Key idea
- Treat the head as a proxy for the body's centre of mass: a "force plate at the head".
- Use **both** earbuds, accelerometer **and** gyroscope, so the model can separate impacts from head rotations.
- Scale all forces to body weight and train **one** model on all activities, with 0.5 s windows for context. There is no step detection, so it also works for jumps.

#### Method / system
1. Low-pass filter the 50 Hz IMU data, stack left and right (12 channels), and cut it into 0.5 s windows (25 × 12).
2. A convolutional encoder–decoder (about 270k parameters) maps each window to two curves, one per foot.
3. Average the overlapping windows and smooth with a 10 Hz low-pass filter.

<div style="text-align: center;">
  <img src="/img/blogs/20261222/impactear_workflow.png" alt="ImpactEar workflow: left and right earbud IMU windows go through a convolutional encoder–decoder that outputs left and right foot vGRF curves" width="760" style="max-width: 100%; height: auto;">
  <p><em>ImpactEar workflow (redrawn from Fig. 4 and Section 4 of the paper).</em></p>
</div>

#### Experiments
- **Dataset / participants:** 30 healthy participants (18 male, 12 female; mean age 28, mean weight 74 kg). Over 6.5 hours of data, released as **ImpactEarDS** on Kaggle (MIT license). It includes 3D GRF, moments and centre of pressure.
- **Setup / hardware:** OpenEarable v1.4 (Bosch BMX160 IMU, 50 Hz) held with a headband.
  - Bertec treadmill: walking at 3 and 5 km/h and three running speeds, 4 min each.
  - Kistler floor force plates: overground walking, running and a jump protocol (counter-movement jumps, front jumps, single-leg jumps, a 60 s exertion set).
  - Footwear not controlled.
- **Metrics:** NRMSE for the curves (RMSE divided by the range of the true curve); MAPE for gait and jump metrics; symmetry index.
- **Validation:** leave-one-subject-out (train on 29, test on 1).
- **Baselines:**
  - the mean ground truth per activity;
  - linear regression;
  - an LSTM adapted from an insole study (Carter et al.);
  - reported results of WalkEar and of sacrum, leg and insole systems.

#### Results
- **Overall:** NRMSE 8.6% (SD 3.9%). Walking 6.3% (best 5.2% at 5 km/h), running 9.6%, jumping 9.6%. Per participant it ranges from 4.5% to 16%, and some single runs exceed 20%.
- **Table 3 (treadmill only):**
  - ImpactEar: walking 5.8%, running 8.5%, jumping 9.6%.
  - The LSTM baseline is close: 6.1%, **8.3%** and 12.1%. It is slightly better on running and clearly worse on jumping.
  - WalkEar is listed at **5.1%** for walking, lower than ImpactEar's 5.8%.
- **On a phone (Pixel 9):** 9.5 ms per window; 270k parameters (about 1 MB, or 0.26 MB if quantised to INT8).
- **Real life:**
  - 25 Hz works as well as 50 Hz.
  - One earbud is worse but still close for walking.
  - Softer surfaces (foam, grass) are worse.
  - Music, head movements and speaking make no clear difference.
- **Downstream:**
  - gait metrics (contact time, peak force, impulse) and jump metrics (air time, take-off and landing force) all under 10% MAPE;
  - step counting 100% correct in the lab;
  - an asymmetric runner detected in the right direction (+9.6% vs a true +7.3%);
  - footstrike type mostly correct;
  - qualitative results on ballet, an activity it never saw.

#### Strengths
- One model for walking, running and jumping, with no step detection, and it even gives sensible output for an unseen activity (ballet).
- A much larger dataset than WalkEar (30 vs 13 people), and it is **public**, with force-plate ground truth, including centre of pressure.
- Small and fast enough for a phone (about 10× fewer parameters than the LSTM).
- Many realistic checks: sampling rate, one earbud, surfaces, music, head and facial movement.

#### Limitations & open questions
- **Accuracy:** worse than insole-based methods (3.2% NRMSE vs 8.5% for running), which the authors admit, yet the related-work section calls insole GRF "not accurate" (0.8–8.8%).
- **Comparison with WalkEar:** the text claims ImpactEar beats WalkEar on walking, but Table 3 shows WalkEar lower (5.1 vs 5.8). The 5.1 also looks like WalkEar's spatio-temporal MAPE rather than its vGRF NRMSE (5.3%). And WalkEar was not retrained on ImpactEarDS, so it isn't a head-to-head comparison.
- **Baselines:** the strongest one (the LSTM) is close except for jumping; the other two are weak.
- **Missing comparison:** no comparison with a simpler design that classifies the activity first and then uses a specialist model per activity. Transitions between activities (walking into running) were not tested.
- **Smoothed ground truth:** the force data is low-passed at 15 Hz, so the sharpest impact peaks are not evaluated. This is also why 25 Hz works as well as 50 Hz.
- **NRMSE** divides by the curve's range, so activities with bigger forces (jumps) look better as a percentage.
- **No orientation correction:** WalkEar showed this matters (vertical displacement error went from 2.7% to 12.2% without it). The authors suggest adding it as future work; loose earbud fit probably explains the outliers.
- **Healthy participants only;** surfaces and music were tested on subsets only.
- **Small inconsistencies:**
  - it is called an "autoencoder", although it maps IMU data to force rather than reconstructing its own input;
  - three kernel sizes are listed for four conv layers;
  - "dense layers" are mentioned, but the architecture uses convolutions;
  - the reported power of 14 µW for radio + CPU seems very low for a phone streaming Bluetooth.

#### Relevance to my research
- ImpactEarDS has force-plate GRF **and centre of pressure**. The authors themselves suggest using it to validate insole methods, so it could be useful for my plantar-pressure work.
- Insole methods (around 3% NRMSE) are still the accuracy reference. A well-validated smart insole could provide the portable ground truth that earable systems lack outside the lab.
- An insole can measure things the head cannot: centre of pressure, heel vs forefoot loading and pressure distribution. Earbuds could add whole-body context.

---

## Comparing the two
- **Where they agree:**
  - Same group and same idea: the head, through two earbuds, carries enough information to estimate ground reaction forces.
  - Both use force plates and instrumented treadmills as ground truth, LOSO evaluation and body-weight normalisation.
  - Both show that two earbuds beat one and that lower sampling rates (20–25 Hz) are acceptable.
- **Where they differ:**
  - **Scope:** walking only vs walking, running and jumping.
  - **Pipeline:** WalkEar is a chain of hand-designed steps (gait events, then segmentation, then separate models per parameter). ImpactEar is a single learned encoder–decoder on sliding windows, with no step detection.
  - **Outputs:** WalkEar gives temporal, spatial and kinetic parameters plus the vGRF curve. ImpactEar gives left and right vGRF curves and derives metrics from them afterwards.
  - **Data:** 13 vs 30 participants; custom earbuds vs OpenEarable; a private vs a public dataset.
  - **Accuracy on walking:** WalkEar is slightly better (5.3% vs about 5.8% NRMSE), but on different datasets.
- **Which to cite for what:**
  - **WalkEar:** holistic walking gait analysis from earbuds (temporal, spatial and kinetic parameters, asymmetry) and orientation correction.
  - **ImpactEar:** cross-activity GRF estimation from earbuds, the public dataset ImpactEarDS, and robustness to real-life conditions.

## My takeaways
1. Earbuds can estimate ground reaction forces surprisingly well: about 5% NRMSE for walking and under 10% for running and jumping. But insole-based systems are still more accurate (around 3%).
2. Classifying the activity is easy; reconstructing force curves per foot is the hard part. One general model works across activities, but its gain over a decent baseline (the LSTM) is mainly on jumping.
3. Always check the comparison tables yourself: the claims in the text (beating WalkEar, insoles being "not accurate") don't fully match the numbers.

## Ideas to try
- [ ] Download ImpactEarDS and check whether its centre-of-pressure data can be used to validate my insole.
- [ ] Compare my insole's vGRF error with these numbers, using the same metric (NRMSE over the whole curve, LOSO).
- [ ] Try a simple "classify the activity, then use a specialist model per activity" baseline on ImpactEarDS.
- [ ] Think about fusing insoles and earbuds: the foot for local pressure, the head for whole-body motion.

## References
1. J. Stuchbury-Wass, Y. Liu, K.-J. Butkow, J. Carter, Q. Yang, M. Ciliberto, E. Preatoni, D. Ma, and C. Mascolo. "WalkEar: Holistic Gait Monitoring using Earables." *2025 IEEE International Conference on Pervasive Computing and Communications (PerCom)*, 2025, pp. 99–109. https://doi.org/10.1109/PerCom64205.2025.00029
2. J. Stuchbury-Wass, M. Ciliberto, Q. Yang, K.-J. Butkow, Y. Liu, T. Röddiger, E. Preatoni, D. Ma, and C. Mascolo. "ImpactEar: Cross Activity Ground Reaction Force Estimation using Earable IMUs." *Proc. ACM Interact. Mob. Wearable Ubiquitous Technol.* 10, 3, Article 152 (September 2026), 25 pages. https://doi.org/10.1145/3831649
