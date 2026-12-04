---
title: Koala
summary: Degree-audit and schedule optimizer for ORU students, modeled as a constraint-satisfaction problem.
# date: TODO: when Koala shipped
context: Personal project · built for ORU students
tags: [Algorithms, Backend, Full-stack]
stack:
  [
    FastAPI,
    Docker,
    Render,
    Supabase,
    Postgres,
    Redis,
    React,
    TypeScript,
    Vite,
    Vercel,
    GitHub Actions,
  ]
featured: true
order: 1
# thumbnail: TODO: own screenshot or diagram in src/assets/projects/
links: {} # TODO: live, github, writeup (the Koala CSP deep-dive note)
---

Koala turns course scheduling into a constraint-satisfaction problem. A backtracking search satisfies four constraints at once: time conflicts, prerequisite-chain pruning, tiered program priority, and credit-hour bounds.

The API is FastAPI in Docker on Render, with Supabase (Postgres + Auth) and Redis behind it. The frontend is React + TypeScript + Vite on Vercel, with CI on GitHub Actions. The test suite has 77 passing pytest tests.
