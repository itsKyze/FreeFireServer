---
name: ui-ux-pro-max
description: UI/UX design intelligence and implementation guidance for building polished, modern, and engaging interfaces. Use when designing UI concepts, layouts, design tokens, responsive animations, and modern frontend styling.
---

# UI/UX Pro Max Best Practices & Design Intelligence

Follow these steps to deliver high-quality, modern, and polished UI/UX output.

## 1. Triage & Goals
- Platform: Web / Mobile / Desktop
- Core Aesthetic: Modern Dark/Vibrant, Glassmorphism, Clean Minimal, Cyberpunk/Gamer theme when appropriate.
- Accessibility & Responsiveness: WCAG AA contrast, touch-friendly targets, mobile-friendly layouts.

## 2. Visual Excellence Standards
- **Typography**: Modern font pairings (Inter, Outfit, Poppins, Roboto).
- **Color Palette**: Harmonious HSL/Hex palettes with primary accents, subtle borders (`rgba(255,255,255,0.08)`), glowing highlights, and soft background gradients.
- **Glassmorphism & Depth**: Multi-layer drop shadows, subtle backdrop blur (`backdrop-filter: blur(12px)`), card borders.
- **Micro-interactions**: Hover transforms, active state button ripples, smooth state transitions (`cubic-bezier(0.4, 0, 0.2, 1)`).
- **States Coverage**: Always design loading skeletons/spinners, empty states with helpful illustrations/actions, and clear inline error messages.

## 3. Concrete Implementation
- Define centralized CSS variables / design tokens for colors, spacing, border-radius, and shadows.
- Avoid cluttered layouts by maintaining consistent whitespace and padding.
