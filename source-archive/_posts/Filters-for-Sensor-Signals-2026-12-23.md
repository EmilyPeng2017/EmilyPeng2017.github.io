---
title: "Filters for Sensor Signals: Low-pass, High-pass, Butterworth and More"
date: 2026-12-23 18:00:00
tags:
  - SignalProcessing
  - Filters
  - IMU
  - Wearables
categories:
  - keeplearning
  - signalProcessing
toc: true
---
<!-- toc -->

<!--
  DRAFT — this file is in _drafts, so it will NOT go online.
  When it's ready: move it to source-archive/_posts, update the date, delete these comments, then push.
-->

> Almost every wearable paper filters its signals somewhere, often in a single sentence such as "a 5th-order Butterworth low-pass filter with a 10 Hz cut-off". While reading WalkEar and ImpactEar I realised I wanted to understand those sentences properly. This post collects the filters I keep meeting: what each one does, when to use it, and how the two papers use them.

<!-- more -->

## 1. What is a filter?
- A signal can be seen as a mix of **slow** and **fast** components. Slow changes are **low frequencies**, fast changes are **high frequencies**. For example, in an IMU signal from walking, the step rhythm is around 1–2 Hz, sensor drift is far below 1 Hz, and vibration and noise are at higher frequencies.
- A **filter** keeps some frequencies and removes others.
- The **cut-off frequency** is the border between "kept" and "removed".
- **Sampling limit (Nyquist):** a signal sampled at *fs* can only contain frequencies up to half of *fs*. At 50 Hz, nothing above 25 Hz exists in the data, so a filter can only work below 25 Hz.

## 2. Low-pass vs high-pass

### What they are
- A **low-pass filter** lets *low* frequencies pass and removes high ones. It **smooths** the signal: noise and vibration disappear, the overall shape stays.
- A **high-pass filter** does the opposite: it removes slow changes such as **drift and offsets**, and keeps the fast parts.

<div style="text-align: center;">
  <img src="/img/blogs/20261223/filters.png" alt="A gait-like signal with drift and noise, its low-pass and high-pass filtered versions, and the frequency responses of Butterworth filters of order 1, 2 and 5" width="760" style="max-width: 100%; height: auto;">
  <p><em>A made-up gait-like signal (steps + slow drift + fast noise), filtered both ways, and the frequency response of Butterworth filters.</em></p>
</div>

### Rule of thumb
- Use a **low-pass** filter when you care about the *shape* of a signal: forces, posture, slow movements.
- Use a **high-pass** filter when you need to remove drift: before integrating acceleration, or to remove gravity or a constant offset.

## 3. Band-pass and band-stop (notch)
- A **band-pass filter** keeps only a range of frequencies, for example 1–4 Hz to keep the step rhythm or a breathing or heart-rate band. It is a low-pass and a high-pass combined.
- A **band-stop filter** removes one range and keeps everything else. A very narrow band-stop is called a **notch filter**; the classic example is removing 50 Hz mains interference from ECG or EMG.

<div style="text-align: center;">
  <img src="/img/blogs/20261223/filter_types.png" alt="Frequency responses of low-pass, high-pass, band-pass and notch filters; Butterworth, Chebyshev, elliptic and Bessel low-pass filters compared; and moving-average, median and Savitzky–Golay smoothing on a spiky signal" width="760" style="max-width: 100%; height: auto;">
  <p><em>(a) The four filter types. (b) Four designs of the same low-pass filter. (c) Three smoothing filters on a noisy signal with spikes.</em></p>
</div>

## 4. Filter designs: Butterworth, Chebyshev, elliptic and Bessel
"Low-pass" says *what* is removed; the design family says *how* the filter behaves around the cut-off.

### Butterworth
- Its passband is **maximally flat**: frequencies below the cut-off pass almost unchanged, with no ripples. That's why it is the default in biomechanics and gait analysis.
- At the cut-off the gain is 0.707 (−3 dB), meaning the amplitude is reduced by about 30%.
- The **order** sets how steep the transition is. Each extra order makes it steeper (−20 dB per decade per order).
- In Python: `b, a = scipy.signal.butter(5, 10, btype="low", fs=50)`, then `y = scipy.signal.filtfilt(b, a, x)`.

### The alternatives
| Design | Strength | Weakness |
|---|---|---|
| **Butterworth** | flat passband, no ripples | moderate steepness |
| **Chebyshev type I** | steeper for the same order | ripples in the passband |
| **Chebyshev type II** | steep, flat passband | ripples in the stopband |
| **Elliptic** | steepest of all | ripples in both bands |
| **Bessel** | keeps the timing and shape of pulses best | the least steep |

## 5. Phase delay and zero-phase filtering
- Most filters shift the signal slightly in time (**phase delay**). For gait events, a shift of a few samples can move a detected heel strike.
- **Offline**, the usual fix is to filter forward and then backward (`filtfilt` in Python, MATLAB and SciPy). The two delays cancel, and the effective order doubles.
- **In real time** this isn't possible, because you can't filter "backwards" into the future. Then you choose a low order, or a design like Bessel, and accept a small delay.

## 6. FIR vs IIR
- **IIR filters** (Butterworth, Chebyshev, elliptic, Bessel) feed their output back into themselves. They are efficient, with only a few coefficients, but their phase delay depends on the frequency.
- **FIR filters** use only a weighted window of input samples. They are always stable and can have a perfectly linear phase (every frequency delayed equally), but they need many more coefficients for a sharp cut-off.
- For small wearables, IIR filters are popular because they need little memory and computation.

## 7. Simple smoothing filters
- **Moving average:** replaces each sample by the mean of its neighbours. Simple, but it flattens peaks.
- **Median filter:** replaces each sample by the median of its neighbours. Excellent for removing **single spikes** (outliers) while keeping sharp edges.
- **Savitzky–Golay filter:** fits a small polynomial in a sliding window. It smooths noise but keeps **peak heights and shapes** better than a moving average, which is useful for force peaks.

## 8. Filters for combining sensors: complementary and Kalman
- A **complementary filter** estimates orientation from an IMU by combining a **high-passed** gyroscope (accurate for fast changes, but it drifts) with a **low-passed** accelerometer (stable over time, but noisy).
- A **Kalman filter** does this in a statistically optimal way: it predicts the next state from a model and corrects it with each new measurement, weighting each by how much it can be trusted.

## 9. How WalkEar and ImpactEar use filters
| Where | Filter | Why |
|---|---|---|
| WalkEar, left/right step detection | low-pass, 5 Hz | remove fast noise, keep the slow left–right lean |
| WalkEar, toe-off detection | Butterworth low-pass, 2 Hz | strongly smooth the vertical jerk signal |
| WalkEar, force ground truth | low-pass, 50 Hz | clean the 1000 Hz force-plate data |
| WalkEar, vertical displacement | **high-pass** between the two integrations | remove drift: integrating acceleration twice makes tiny offsets grow into large errors |
| ImpactEar, force ground truth (treadmill) | low-pass, 15 Hz | remove treadmill vibration |
| ImpactEar, IMU input | low-pass, same cut-off as the ground truth | make input and target equally smooth |
| ImpactEar, model output | Butterworth low-pass, 5th order, 10 Hz | smooth edge effects where prediction windows are joined |

**One side effect worth noticing:** because ImpactEar's ground truth is low-passed at 15 Hz, the sharpest part of the impact peak is never evaluated. The authors explain that this is also why sampling at 25 Hz worked as well as 50 Hz. A filter choice can quietly change what an accuracy number means.

## 10. How to choose a filter
1. **Decide what you want to keep:** the shape (low-pass), changes without drift (high-pass), one rhythm (band-pass), or everything except one interference (notch).
2. **Pick the cut-off from the signal:** look at a frequency spectrum, or use values from similar studies. Gait forces are often low-passed around 10–20 Hz.
3. **Start with a Butterworth of order 2–4**, filtered forward and backward if you work offline.
4. **Use a median filter first** if the data has spikes.
5. **Report everything:** type, order, cut-off, and whether it was zero-phase, so others can repeat it.

## References
1. J. Stuchbury-Wass et al. "WalkEar: Holistic Gait Monitoring using Earables." *IEEE PerCom*, 2025. [https://doi.org/10.1109/PerCom64205.2025.00029](https://doi.org/10.1109/PerCom64205.2025.00029)
2. J. Stuchbury-Wass et al. "ImpactEar: Cross Activity Ground Reaction Force Estimation using Earable IMUs." *Proc. ACM IMWUT* 10(3), 2026. [https://doi.org/10.1145/3831649](https://doi.org/10.1145/3831649)
3. SciPy signal processing documentation. [https://docs.scipy.org/doc/scipy/reference/signal.html](https://docs.scipy.org/doc/scipy/reference/signal.html)
