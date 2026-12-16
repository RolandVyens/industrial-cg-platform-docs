---
title: "Industrial Light AOV Splitter Manual"
description: "Welcome to the user manual for the Industrial Light AOV Splitter add-on for Blender."
---
# Industrial Light AOV Splitter Manual

Welcome to the user manual for the **Industrial Light AOV Splitter** add-on for Blender.

## **Recommended Reading Order**

1. [Usage & Guidelines](/en/industrial-light-aov-splitter/manual/usage) — Setting up light collections, constraints, and testing.
2. [Nuke Auto-Shuffle Integration](/en/industrial-light-aov-splitter/manual/nuke-setup) — Setting up the companion script inside Nuke.

---

> 💡 **Core Design Concept:**
> In professional VFX pipelines, lights are split into individual lightgroups so compositors can dial in exposure, colors, and balance. Traditional lightgroups output merged RGBA images. 
> This splitter breaks down each lightgroup into **four independent component channels** (Diffuse, Specular, Transmission, Volume), providing complete post-production control.
