---
title: ML-Ch2-P2-End to End Machine Learning Project
tags:
  - Machine Learning
  - Hands-On Machine Learning
disqusId: ml-ch2-p2
draft: true
toc: true
date: 2025-01-09 23:47:31
categories:
  - keeplearning
  - machineLearning
---

<!-- toc -->

[Machine Learning blog series]([tags/Machine Learning](https://emilypeng2017.github.io/tags/Hands-On-Machine-Learning/))
#  **Introduction**  

Welcome to this exciting chapter  Again! 

<!-- more -->
---


#  **Step 3: Explore and Visualize the Data to Gain Insights**  

- make a copy of the original dataset so we can revert to it afterwards

## Visualizing geographical data
Since the dataset includes geographical information, it is a good idea to create a scatterplot of all the districts to visualize the data.

```python
housing.plot(kind='scatter', x='longitude', y='latitude', grid=True)
plt.show()
```

<div style="text-align: center;"> 
  <img src="/img/blogs/18_ch2_2/1.png" alt="Fig 1: A geographical scatterplot of the data" width="600">
</div>
But this is hard to see any particular pattern. Setting the alpha option to 0.2 makes it easier to visualize the places where there is a high density of data points.

```python
housing.plot(kind='scatter', x='longitude', y='latitude', grid=True, alpha=0.2)
plt.show()
```

<div style="text-align: center;"> 
  <img src="/img/blogs/18_ch2_2/2.png" alt="Fig 1: A better visualization that highlights high-density areas" width="600">
</div>

Next, let's look at the housing prices. The radius of each circle represents the district's population (option s), and the color represents the price (option c). We can use a predefined color map (option cmap) called *jet*, which ranges from blue (low values) to red (high prices).
```python
housing.plot(kind='scatter', x='longitude', y='latitude', grid=True,
             s=housing["population"] / 100, label="population",
             c="median_house_value", cmap="jet", colorbar=True,
             legend=True, sharex=False, figsize=(10,7), alpha=0.2)
plt.show()
```
<div style="text-align: center;"> 
  <img src="/img/blogs/18_ch2_2/3.png" alt="Fig 1: A better visualization that highlights high-density areas" width="600">
</div>


## Look for corrections


## Experiment with attribute combinations


---

#  **Step 4: Prepare the Data for Machine Learning Algorithms**  



---

#  **Step 5: Select a Model**  



---

#  **Step 6: Fine-Tune the Model**  



---

#  **Step 7: Present the Solution**  



---

#  **Step 8: Launch, Monitor, and Maintain the System**  


