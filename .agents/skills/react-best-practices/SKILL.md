---
name: react-best-practices
description: React performance optimization guidelines from Mastra and Redpanda Engineering. Use when writing, reviewing, or refactoring React/JS frontend code to ensure optimal performance, bundle optimization, and re-render efficiency.
---

# React Best Practices & Performance Optimization

## Priority-Ordered Guidelines

| Priority | Category                  | Impact      |
| -------- | ------------------------- | ----------- |
| 1        | Eliminating Waterfalls    | CRITICAL    |
| 2        | Bundle Size Optimization  | CRITICAL    |
| 3        | Client-Side Data Fetching | MEDIUM-HIGH |
| 4        | Re-render Optimization    | MEDIUM      |
| 5        | Rendering Performance     | MEDIUM      |
| 6        | JavaScript Performance    | LOW-MEDIUM  |

## Critical Patterns

### 1. Eliminate Waterfalls
- Use `Promise.all()` or parallel fetching for independent async calls.

### 2. Reduce Bundle Size
- Avoid large barrel file imports where possible.
- Lazy-load non-critical dependencies and routes.

### 3. Re-render Optimization
- Use lazy state initialization (`useState(() => expensiveCalculation())`).
- Use memoization (`useCallback`, `useMemo`, `React.memo`) where appropriate on heavy components.
- Keep state local to where it is used.

### 4. DOM Rendering & UI Performance
- Use `content-visibility: auto` for long scrollable lists.
- Optimize CSS animations: animate `transform` and `opacity` instead of layout properties (`width`, `height`, `top`, `left`).

### 5. JavaScript Micro-optimizations
- Use `Set` / `Map` for fast repeated lookups.
- Avoid unnecessary mutations and array copies.
