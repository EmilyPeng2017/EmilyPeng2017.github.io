---
title: "Neural Networks Explained Through ImpactEar"
date: 2026-12-23 19:00:00
tags:
  - DeepLearning
  - NeuralNetworks
  - Evaluation
  - Earables
categories:
  - keeplearning
  - machineLearning
toc: true
---
<!-- toc -->

<!--
  DRAFT — this file is in _drafts, so it will NOT go online.
  When it's ready: move it to source-archive/_posts, update the date, delete these comments, then push.
-->

> ImpactEar (IMWUT 2026) turns earbud motion into foot forces with a small neural network, and its method section is packed with terms: tensors, convolution layers, batch normalisation, dropout, transposed convolutions, L1 loss, Adam, LOSO… This post goes through them one by one, using ImpactEar as the running example.

<!-- more -->

## 1. What a neural network is
- A neural network is a function with many adjustable numbers called **weights** (or **parameters**). It takes an input, such as sensor data, and produces an output, such as a force curve.
- It is built from **layers**. Each layer transforms its input a little; stacking many layers lets the network learn complicated relationships.
- **Training** means adjusting the weights so the output gets closer to the correct answer:
  1. run a batch of examples through the network;
  2. measure how wrong the output is with a **loss function**;
  3. compute how each weight should change to reduce the loss (**backpropagation**);
  4. update the weights with an **optimiser**, and repeat.
- ImpactEar's network has about **270,000 parameters**. Its LSTM baseline has about 2.2 million.

## 2. The input: understanding the tensor size 25 × 1 × 12
A **tensor** is a multi-dimensional array. Each number in "25 × 1 × 12" is the size of one dimension:

<div style="text-align: center;">
  <img src="/img/blogs/20261223/tensor_shape.png" alt="Diagram of a 25 by 12 grid of IMU samples going through the encoder-decoder and coming out as a 25 by 2 grid of left and right foot forces" width="760" style="max-width: 100%; height: auto;">
  <p><em>The input and output of ImpactEar's model for one 0.5 s window.</em></p>
</div>

- **25 = time.** Each window is 0.5 s long and the IMU samples at 50 Hz: 0.5 × 50 = 25 samples, one every 20 ms.
- **12 = channels.** At every moment, each earbud gives 3 accelerometer axes and 3 gyroscope axes: 2 × 6 = 12 numbers.
- **1 = an extra dimension of size 1.** It adds no data; it shapes the window so it fits a 2D convolution layer. The paper doesn't explain this choice further.
- **Batch:** during training, 16 windows are processed at once, so the model actually receives 16 × 25 × 1 × 12.
- **Output: 25 × 2.** For each of the 25 time steps, one force value for the left foot and one for the right foot.
- Windows overlap: for treadmill data a new window starts every 0.25 s, so each moment appears in two windows (the rarer overground and jump data overlap even more, to get more training examples).

## 3. The building blocks

### Convolution layer
- A convolution layer slides a small **kernel** (a short list of weights) along the signal. At each position it multiplies and adds, producing one value of a new signal called a **feature map**.
- The kernel's weights are learned. One kernel might learn to detect sudden impacts, another a slow rise in force, another a head rotation.
- **Kernel size** is how many time steps the kernel looks at once. ImpactEar lists kernel sizes of 11, 5 and 3: wide kernels see slow patterns, narrow ones see sharp details.
- **Channels** (32, 64, 128, 256 in ImpactEar's encoder) is how many different kernels a layer has, so how many different features it can detect.

<div style="text-align: center;">
  <img src="/img/blogs/20261223/convolution.png" alt="A size-3 kernel with weights minus one, zero, plus one sliding over a 25-step signal, producing an output that shows how much the signal changes at each step" width="760" style="max-width: 100%; height: auto;">
  <p><em>A hand-made kernel [−1, 0, +1] acts as a "change detector". In a real network the kernel weights are learned.</em></p>
</div>

### Batch normalisation
- Rescales each layer's outputs so they keep a stable range (about zero mean and unit variance) during training. This makes training faster and more stable.

### ReLU activation
- ReLU keeps positive values and sets negative values to zero: max(0, x). Without such a non-linear step, a stack of layers could only learn straight-line relationships.

### Dropout
- During training, randomly switches off a fraction of the values (ImpactEar uses 10% in the first layers, rising to 25%). The network can't rely on any single feature, which reduces **overfitting** (learning the training data by heart instead of the general pattern). Dropout is turned off when the model is used.

### Transposed convolution
- The "reverse" of a convolution: it expands a compact feature map back towards the original time resolution. ImpactEar's decoder uses transposed convolutions, halving the number of channels at each step until the last one outputs 2 channels.

## 4. Encoder–decoder networks

### What it is
- An **encoder–decoder** network has two halves. The **encoder** compresses the input into a compact set of features, keeping the information that matters for the task and dropping noise. The **decoder** expands those features into the output.
- It is used when the output is itself a signal or an image, not a single number: for example, turning a noisy signal into a clean one, or head motion into a force curve.
- It is different from an **autoencoder**: an autoencoder learns to reconstruct *its own input*, while ImpactEar maps IMU data to *force*. The paper calls its model an autoencoder, but "encoder–decoder" is the more accurate name.

### State of the art
- **U-Net** (originally for medical image segmentation) is the best-known encoder–decoder. It adds "skip connections" that pass fine details from the encoder directly to the decoder. The hEARt paper from the same lab used a U-Net to denoise in-ear heart sounds.
- **Sequence-to-sequence models** (LSTMs, and now Transformers) map one sequence to another, either step by step (LSTM) or using attention over the whole sequence (Transformer).
- For force curves from wearables, both recurrent models (for example the bidirectional LSTM that Carter et al. used for insoles) and convolutional models are common. ImpactEar chose a small convolutional one because convolutions run in parallel, which makes them faster on a phone. On walking and running the LSTM baseline was about as accurate; on jumping, ImpactEar was clearly better.

## 5. How the network reconstructs the left and right foot
- The decoder's **last layer outputs 2 channels**: channel 1 is the left foot, channel 2 the right foot.
- During training, each channel is compared with the force-plate measurement **for that foot**. That is how the network learns which patterns in the 12 input channels belong to which foot.
- Both earbuds go into the model together, so the network can use differences between the left and right ear.
- The hard part is walking: then both feet are on the ground at the same time, and the head mostly feels the **total** force. Splitting that total into left and right has to be learned from small differences between the earbuds.
- When one earbud is missing (its channels set to zero), the model still works, but it is less accurate. Using only the right earbud was worse than only the left for running. The authors think the model leans more on the left channels, which come first in the input.
- When neither foot touches the ground (the flight phase of running, or a jump), the correct output is zero for both.

## 6. Training: loss, optimiser, batches and epochs
- **Loss function:** ImpactEar uses the **L1 loss**, the average absolute difference between the predicted and true force curves. The common alternative, **L2** (mean squared error), punishes large errors much more strongly. L1 is less sensitive to occasional large errors.
- **Body-weight normalisation:** all forces are divided by the person's body weight before training, so walking, running and jumping share one scale and the model learns shapes rather than absolute sizes.
- **Optimiser: Adam.** It decides how much to change each weight after every batch, adapting the step size for each weight automatically. It is the most common default.
- **Batch size 16:** the weights are updated after every 16 windows.
- **200 epochs:** one epoch is one pass through the whole training set, so the model sees every window 200 times.
- **Post-processing:** the overlapping window predictions are averaged into one continuous curve, then smoothed with a 10 Hz low-pass filter (see my post on filters).

## 7. Evaluating the model: metrics and LOSO

| Term | What it means | Used in ImpactEar for |
|---|---|---|
| **MAE** (mean absolute error) | average of the absolute differences, in the original unit (N, s) | – (WalkEar uses it) |
| **MAPE** (mean absolute percentage error) | average absolute error divided by the true value, in % | gait and jump metrics (contact time, peak force, air time…) |
| **NRMSE** (normalised root mean square error) | RMSE of the whole curve divided by the curve's range (max − min), in % | the force curves: 8.6% overall |
| **Symmetry index** | (left − right) / reference × 100%; here the reference is the left–right average | gait asymmetry |

| Validation scheme | What it means |
|---|---|
| **LOSO** (leave-one-subject-out) | train on all participants but one, test on that one, repeat for everyone, then average. ImpactEar trains on 29 and tests on 1, 30 times. |
| **LOPO** (leave-one-participant-out) | exactly the same as LOSO, just another name |
| **k-fold cross-validation** | split all data into k parts and test on each part in turn. Data from the same person can end up in both training and test, so results usually look better. |

- **Why LOSO matters:** it tests the model on a person it has never seen, which is the real situation for a new user.
- **One caution about NRMSE:** it divides by the curve's range, so activities with larger forces (jumps, running) can get a smaller percentage for the same absolute error.

## 8. Running the model on a phone: size, computation and latency
- **Model size:** 270k parameters take about 1.03 MB. With **INT8 quantisation** (storing each weight in 8 bits instead of 32) it shrinks to about 0.26 MB, small enough, according to the authors, to fit an OpenEarable 2.0 with 1 MB of flash memory.
- **FLOPs** (number of arithmetic operations) estimate how much computation one prediction needs: about 4.3 × 10⁸ according to the paper. (It says this was estimated with a 50-sample window, while the model uses 25 samples.)
- **How the latency was measured:** they built an Android app that streams IMU data from the OpenEarable over Bluetooth and runs the model, converted to PyTorch Lite, on a **Google Pixel 9**. The reported **9.5 ms** is the average time to run the model on one window.
- **What that number leaves out:** waiting for the 0.5 s window to fill, and the Bluetooth transfer. The delay a user would notice is therefore longer than 9.5 ms.
- **For comparison:** WalkEar measured latency **per step** on an iPhone 15 Pro: 0.39 s overall, fast enough because people take a step about every 0.5 s.
- **To measure it myself:** record a timestamp before and after the model call on the real device, repeat many times after a few warm-up runs, and report the mean (± SD) together with the device and window length.

## 9. One model, many tasks
- Because ImpactEar outputs a full force curve for each foot, many measures can be calculated from the same output afterwards, without training a new model for each task:
  - **gait metrics:** contact time, peak force and impulse (all under 10% MAPE);
  - **jump metrics:** air time, take-off force and landing force (all under 10% MAPE);
  - **gait asymmetry:** the right direction for an asymmetric runner (estimated +9.6% vs a true +7.3%);
  - **footstrike type:** heel strike vs forefoot strike;
  - **ballet,** an activity it never saw in training, compared only with video.
- This is the advantage of predicting a rich output (a curve) instead of a single number: one model can serve many applications.

## References
1. J. Stuchbury-Wass et al. "ImpactEar: Cross Activity Ground Reaction Force Estimation using Earable IMUs." *Proc. ACM IMWUT* 10(3), 2026. [https://doi.org/10.1145/3831649](https://doi.org/10.1145/3831649)
2. J. Stuchbury-Wass et al. "WalkEar: Holistic Gait Monitoring using Earables." *IEEE PerCom*, 2025. [https://doi.org/10.1109/PerCom64205.2025.00029](https://doi.org/10.1109/PerCom64205.2025.00029)
3. O. Ronneberger, P. Fischer, and T. Brox. "U-Net: Convolutional Networks for Biomedical Image Segmentation." *MICCAI*, 2015. [https://arxiv.org/abs/1505.04597](https://arxiv.org/abs/1505.04597)
