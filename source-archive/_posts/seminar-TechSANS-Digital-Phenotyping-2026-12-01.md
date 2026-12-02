---
title: 'TechSANS: An X-Ray of a Digital Phenotyping Study'
thumbnail: /img/blogs/45_seminar/2.png
date: 2026-12-01 17:00:00
tags:
  - SeminarNotes
  - digital phenotyping
  - digital biomarkers
  - mobile health
  - cognitive impairment
  - wearable sensors
  - Cambridge
categories:
  - keeplearning
  - seminars
disqusId: seminar_20261201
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

> Notes from the University of Cambridge Mobile Health Seminar: a candid look inside TechSANS, a study that tries to assess cognitive health in older adults from smartphone and smartwatch data. The talk covered the design, the first results, and the human problems that come up when "passive" sensing meets real life.

<!-- more -->

## Seminar information
- **Presenter:** Edison Thomaz, Ph.D., Associate Professor, Chandra Dept. of Electrical and Computer Engineering, The University of Texas at Austin
- **Date:** 2026-12-01
- **Series:** University of Cambridge Mobile Health Seminar (online)
- **Topic keywords:** digital phenotyping, digital biomarkers, mild cognitive impairment (MCI), passive sensing, gait, keystroke dynamics, adherence

## 1. What is digital phenotyping?
A *phenotype* is how a person's genes and environment show up in observable traits: behaviour, cognition, mood. **Digital phenotyping** measures these traits continuously, in daily life, using data from personal devices such as smartphones and smartwatches, instead of relying only on occasional questionnaires or clinic tests.

**TechSANS** = *Technology for Smartphone Assessment of Neurocognitive Symptoms*. It is an NIH-funded project at UT Austin that aims to characterize cognitive functioning "in a more naturalistic, unobtrusive, efficient and continuous manner".

## 2. Motivation: episodic vs. continuous assessment
Current practice relies on **episodic** clinic assessments, e.g. tests at months 1, 6 and 12. The key figure of the talk compared two people:
- With three clinic snapshots, person A seems to improve and person B looks stable.
- With continuous data, person A is actually stable but fluctuating, and the three visits happened to land on a low, a medium and a high day. Person B is the one with a real trend.

<img src="/img/blogs/45_seminar/1.png" alt="Episodic vs. continuous assessment" style="width:100%;">
*Slide: Edison Thomaz / UT Austin.*

So sparse sampling of a fluctuating signal can give **a false positive and a false negative at the same time**. The argument is that assessments built into everyday life would describe a person's health more truthfully.

## 3. The original design: three thrusts
<img src="/img/blogs/45_seminar/2.png" alt="TechSANS framework: three thrusts" style="width:100%;">
*Slide: Edison Thomaz / UT Austin.*

| Thrust | Content |
|---|---|
| 1. Passive data collection | Smartphone + smartwatch, no active use needed |
| 2. Digital biomarkers & cognitive state modelling | Features from **mobility, smartphone interactions, activities of daily living (ADL), speech, sociability**; feature extraction, biomarker identification, personalised risk models |
| 3. Visual analytics interface | Dashboards for physicians and caregivers: behavioural patterns, biomarker validation, disease forecasting |

Planned features included gait speed and symmetry, sedentary bouts, routine entropy, tapping/keystroke speed, ADL recognition (cooking, eating, grooming…), acoustic speech features (pauses, F0 variability, MFCC, response latency), and call/text frequency and reciprocity.

A mock-up dashboard showed a patient's year in a calendar view, e.g. "45% decrease in social interactions" and "35% increase in repetitive household tasks", with a 3- and 6-month prognosis.

<img src="/img/blogs/45_seminar/3.png" alt="Mock-up of the visual analytics dashboard" style="width:100%;">
*Slide: Edison Thomaz / UT Austin.*

The planned study: **100 participants over 1 year, stratified by cognitive function**, iOS and Android apps, neuropsychological and hearing tests, self and collateral (study partner) surveys, 50+ candidate biomarkers.

## 4. Ground truth: cognitive assessments
Protocol: **NACC UDS v3 telephone battery (Form C2T)** plus the Verbal Series Attention Test, given remotely by a trained speech-language pathology graduate student.

| Instrument | Domain |
|---|---|
| Craft Story 21 (immediate & delayed recall) | Episodic memory |
| MoCA-Blind | Global cognition |
| Number Span (forward/backward) | Working memory |
| Animal Fluency | Semantic memory |
| Auditory Naming Test | Language |
| Verbal Series Attention Test | Attention / executive function |

**Timeline:** full neuropsychological assessment + speech sample at months **0, 6 and 12**; health and well-being surveys and collateral feedback every 3 months; continuous passive sensing throughout. Backend in REDCap; the speech pipeline uses ASR task segmentation, speaker diarization and phoneme alignment.

## 5. The app as built
- iOS app runs in the background; it captures motion, activity, gait, location, device usage, keyboard typing, communication and ambient light.
- The last four need **Apple SensorKit**, which requires Apple's research approval.
- The voice recorder is used **only during cognitive assessments**, so there is no passive everyday audio.
- Data upload only on Wi-Fi when charging or above 50% battery, to HIPAA-compliant AWS.
- Tip for other teams: without SensorKit, use standard iOS frameworks or platforms such as **Avicenna** and **mindLAMP**; the Android version was later built on **Beiwe**.

**Analytic pipeline:** passive sensing → 145–147 daily features → linked to cognitive performance with **GLMMs** (generalised linear mixed models) → "preliminary associations".

## 6. Results
### 6.1 Feasibility and adherence
- **141 days** of measures per participant on average, covering **74.4%** of the data inclusion period.
- No privacy withdrawals; one participant disabled one data stream.
- Coverage varied by person and modality: some participants were missing whole streams (e.g. watch-based gait, or location).

<img src="/img/blogs/45_seminar/4.png" alt="Data coverage by modality and participant" style="width:100%;">
*Slide: Edison Thomaz / UT Austin.*

### 6.2 Who took part (association analysis)
- **21 participants**: 17 cognitively normal, 3 possible MCI, 1 possible dementia.
- Age 75.8 ± 4.9 years; **17.7 ± 1.8 years of education**.
- Daily life: 0.9 h driving, 0.6 h walking, ~50 km travelled, 29 phone unlocks, 2.6 h phone use, 5 calls / 22 texts, ~380 s of typing per day; 2,500–4,000 steps. A very **car-dependent** cohort.

### 6.3 Preprocessing choices
- Time zones inferred from location; travel days with time-zone changes excluded.
- A valid day needs ≥ 14 h of sensing between 6 a.m. and midnight.
- Zeros are imputed only for event streams on well-covered days, so "phone off" is not confused with "no activity".
- **Missingness as signal:** app inactivity may itself reflect cognitive impairment, so it is not imputed away.

### 6.4 Associations with cognition
<img src="/img/blogs/45_seminar/5.png" alt="Associations between digital features and cognitive tests" style="width:100%;">
*Slide: Edison Thomaz / UT Austin.*

Worse working, episodic and semantic memory were associated with:
- **Typing:** slower typing, more typing errors
- **Gait:** slower walking, higher asymmetry, lower cadence

This is consistent with earlier literature on gait speed and regularity, gait asymmetry in Alzheimer's disease, and keystroke timing. **Take-home: motor function is a valuable behavioural domain.**

### 6.5 Prediction with sequences
- Earlier work: multi-week aggregate features + Random Forest / XGBoost, often one modality.
- This work: an **LSTM over 30-day sequences** of daily features from six modalities.
- Cohort: **36 participants, 12 with cognitive impairment**, 3,351 sliding 30-day sequences from 5,115 unique days, first 6 months of data per person.
- Two tricks for small cohorts:
  - **Routine-aware augmentation:** synthetic sequences where a day is swapped for a behaviourally similar day.
  - **Demographic personalisation:** training samples reweighted toward people similar to the test participant.
- Result: participant-level **AUPRC rose from 0.637 to 0.766** (sensing + demographics).
- Note: age was matched (75.5 vs 75.4), but the impaired group had **more** education (18.2 vs 16.3 years).

## 7. Passive data collection ≠ passive study
The most valuable part of the talk. The study is a sociotechnical system of **people** (participants, collaterals, staff), **technology** (phones, OS, networks, cloud, third-party software) and **policy** (IRB, App Store review). A failure anywhere means missing or corrupted data, and many "technical" failures are actually human.

**Eleven human-centred challenges:**
| Challenge | What they encountered |
|---|---|
| Recruitment | Slow by usual outreach; relied on a trusted community partner and, unexpectedly, paid ads |
| Remote onboarding & assessment | Less travel, but friction moved to video-call logins and permission dialogs |
| Data capture & upload | Missing data could be a technical failure *or* a real behaviour change |
| Travel & connectivity | Trips, cruises and home Wi-Fi habits created gaps to anticipate, not correct |
| Privacy, security & trust | Some still declined; trust must be built and kept |
| App install & use | iOS background requirements clashed with long-standing phone habits |
| Collateral informants | A study partner per participant added a second point of failure |
| Account sharing | Shared Apple IDs and iCloud sync risked mixing or losing data |
| Phone change & upgrade | New devices and incompatible accessories broke continuity |
| Communication | A year of repeated contact led to frustration, sometimes hostility |
| Technical issues | Battery drain, discontinued tools, and a grain of rice in a charging port |

**Advice from the speaker:** plan the whole pipeline up front, including privacy and security of data at rest and in transit, and tailor inclusion rules to each modality.

## 8. My critical notes
- **Design vs. reality.** Passive speech, face-to-face conversation and ADL sensing were dropped or reduced; the final findings rest mainly on typing and gait.
- **Small, highly educated sample.** 21 people (only 4 impaired) and ~18 years of education limit the variation in cognition, and the "stratified by cognitive function" goal was not reached. Paid-ad recruitment likely selects tech-savvy older adults.
- **Many features, few people.** About 147 features vs. 21 participants and 6 outcomes means hundreds of tests. Many features are percentiles of the same signal (e.g. cadence P5–P95), so one finding can appear many times. Some directions were counter-intuitive (e.g. fewer outgoing calls associated with better delayed recall).
- **Ground truth is still episodic.** Cognitive tests at months 0, 6 and 12 match the three-snapshot design criticised in the motivating figure.
- **Missingness tension.** "Missingness as signal" conflicts with inclusion rules (≥ 14 h/day, ≥ 23 of 30 days) that drop the low-coverage days that may carry that signal.
- **Demographics in the model.** The impaired group being *more* educated is the opposite of the usual pattern; a model that uses demographics may partly learn this cohort-specific effect.
- **Context dependence.** Mobility features from car-dependent Texas may not transfer to walking and cycling cities like Cambridge.


## Personal reflections
First of all, I think this research's goal is too broad to be solved by a single study, it's ambitious though.

And I think probably there should be some verification test to a small group of participants to see if the digital phenotyping results are consistent with the traditional cognitive tests.

As the speaker said, the dataset cannot be shared due to privacy concerns, but I think it would be very interesting to see if the model can be generalized to other cohorts, and if the model can be used to predict cognitive decline in a longitudinal study.

Recently I have a colleague who has collected a large dataset of patients but finnaly found the data was wrong for some sensors. This reminds me that for this kind of research, the data quality is very important, and the data collection process should be carefully designed and monitored.

I am also curious about Apple SensorKit, which is a new framework for iOS that allows developers to access sensor data from the device. And it even include gait analysis, which is very useful for this kind of research.


## Resources
- TechSANS project website: https://techsans.ece.utexas.edu/
- Open-source / research sensing platforms mentioned: Beiwe, mindLAMP, Avicenna, Apple SensorKit
