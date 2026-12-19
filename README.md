# OraPerOra — Community Digital Time Bank (TWEB)

<p align="left">
  <a href="https://github.com/antofallea/TWEB-project/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/antofallea/TWEB-project/ci.yml?style=for-the-badge&label=Full--Stack_CI&logo=githubactions" alt="Full-Stack CI" />
  </a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Spring_Boot-3.3_(Java_21)-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot" />
  <a href="https://github.com/antofallea/TWEB-project/releases">
    <img src="https://img.shields.io/github/v/release/antofallea/TWEB-project?style=for-the-badge&color=0ea5e9" alt="Release" />
  </a>
  <img src="https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge" alt="MIT License" />
</p>

**OraPerOra** is a full-stack **neighborhood digital time-bank platform** where community members exchange skills and services using **time (hours)** instead of money — tracking hourly balances, offers/requests, exchanges, reviews, and moderation workflows.

---

## Architecture

```mermaid
flowchart LR
    UI["React 19 + TypeScript + Vite SPA<br/>(frontend/)"] -->|REST JSON API| API["Java 21 + Spring Boot 3.3<br/>(backend/)"]
    API --> JPA["Spring Data JPA / Hibernate"]
    JPA --> DB[("Relational Database")]
```

---

## Quick Start

### Backend (Java 21 + Maven)
```bash
cd backend
./mvnw spring-boot:run
```

### Frontend (Node.js 22 + Vite)
```bash
cd frontend
npm install
npm run dev
```

---

## Software Engineering Lifecycle Documentation

- [`01-visione.md`](01-visione.md) — Product vision & stakeholder analysis
- [`02-ideazione.md`](02-ideazione.md) — Ideation & functional requirements
- [`03-progettazione.md`](03-progettazione.md) — Architecture & data design
- [`04-sintesi.md`](04-sintesi.md) — Implementation synthesis & verification
- [`05-presentazione.md`](05-presentazione.md) — Final presentation deck notes

## License

Released under the [MIT License](LICENSE).
