---
title: Vienna waits for me
tags:
  - travel
  - Europe
  - Vienna
  - Austria
categories:
  - articles
disqusId: id
toc: true
draft: true
date: 2025-01-11 21:47:22
---
<!-- toc -->

<div style="text-align: center;">
    <img src="img/blogs/0_re/ewsn.jpg" alt="EWSN Sand painting performance" width="600"> 
</div> 

<!-- toc -->
# Introduction
In this blog series, I will be documenting my learning journey with the book *Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow* by Aurélien Géron. This book is an excellent resource for gaining practical skills in machine learning and deep learning using Python libraries like Scikit-Learn, Keras, and TensorFlow. My goal is to learn and implement the algorithms discussed in the book and apply them to real-world problems.

## Learning Plan
I plan to cover the following topics over the course of this series:
1. Supervised Learning: Linear Regression, Decision Trees, KNN
2. Unsupervised Learning: Clustering and Anomaly Detection
3. Deep Learning: Neural Networks, CNNs, RNNs
4. Model Evaluation and Optimization

Each blog post will focus on a specific chapter or concept from the book, with practical code examples and insights.

# Chapter 1: Introduction to Machine Learning
## Key Concepts
- **Machine Learning**: A type of AI that allows systems to learn from data and improve over time without being explicitly programmed.
- **Supervised Learning**: Learning from labeled data to predict outcomes.
- **Unsupervised Learning**: Learning from unlabeled data to discover patterns.

### Key Algorithms Covered
- **Linear Regression**: A method to model the relationship between a dependent variable and one or more independent variables.
- **Logistic Regression**: Used for binary classification problems.

## Code Implementation
```python
# Example of Linear Regression in Scikit-Learn
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.datasets import make_regression

# Create a sample regression dataset
X, y = make_regression(n_samples=100, n_features=1, noise=0.1, random_state=42)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train the model
model = LinearRegression()
model.fit(X_train, y_train)

# Make predictions
predictions = model.predict(X_test)

# Print the predictions
print(predictions[:10])
