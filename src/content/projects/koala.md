---
title: Koala
summary: Degree-audit and schedule optimizer for ORU students, modeled as a constraint-satisfaction problem.
# date: TODO: when Koala shipped
context: Personal project · built for ORU's 5,000+ students
tags: [Algorithms, Backend, Full-stack]
stack:
  [
    FastAPI,
    PostgreSQL,
    Supabase,
    Redis,
    Docker,
    React,
    TypeScript,
    Vite,
    GitHub Actions,
    Render,
    Vercel,
  ]
bullets:
  - "Degree-audit and schedule optimizer for ORU students, modeled as a constraint-satisfaction problem."
  - "Backtracking search over four constraints at once, with 77 passing pytest tests."
order: 1
# thumbnail: TODO: own screenshot or diagram in src/assets/projects/
links:
  live: https://koala-woad.vercel.app/
  github: https://github.com/ChukwuemekaCoder/koala
  # writeup: TODO (the Koala CSP deep-dive note)
---

Koala turns course scheduling into a constraint-satisfaction problem. A backtracking search satisfies four constraints at once: time conflicts, prerequisite-chain pruning, tiered program priority, and credit-hour bounds.

The API is FastAPI in Docker on Render, with 12+ REST endpoints, PostgreSQL and auth on Supabase, and Redis caching. The frontend is React + TypeScript + Vite on Vercel, with CI on GitHub Actions. The test suite has 77 passing pytest tests.
