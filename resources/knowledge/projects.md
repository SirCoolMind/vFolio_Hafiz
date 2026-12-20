# Projects

## National Placement System (Unijaya, 2025 – present)
Role: Lead Programmer, took over mid-project.
- Challenge: inherited a project with misaligned requirements that had to filter placements for 16M+ applicants across 160–240M applications a year by posting criteria.
- Solution: re-planned delivery and realigned requirements with the client; combined backend logic with database-level processing to sync and filter the data efficiently.
- Scale: filtering by candidate criteria covers 300,000+ candidates for each job, which means filtering more than 200 GB of data, and results still come back in under a minute.
- Impact: reliable, accurate processing at national scale and a client relationship built on trust and clear communication.

## Transaction Analytics Platform (Unijaya, 2025 – present)
Role: Lead Programmer and Git lead.
- Challenge: the client's Power BI dashboards took 3 minutes to generate over 14M rows of raw daily transactions.
- Solution: replaced Power BI with a lean backend and an OLAP database (ClickHouse) suited to the workload; set up full CI/CD with a DevSecOps flow (SAST, DAST, VAPT) on GitLab.
- Impact: full report generated in under 3 seconds (60× faster) and 14M rows processed in about 1 second. Praised by the client and delivered ahead of schedule.
- In simple words: he used the right tool for each job. An OLAP database (ClickHouse) handles the reporting and dashboard modules for high throughput, while a regular relational database (RDBMS) keeps handling the transactional modules.

## RM280k solo project (Unijaya)
Management trusted Hafiz to build an RM280k project on his own as the solo developer, which gave the company high CapEx efficiency and direct OpEx savings compared with staffing a full team.
- What it does: integrates AI into a workflow module. The AI generates answers with citations, retrieving sources from newspapers and social media and transcribing live video.
- Hafiz also handled the technical discussions and requirements with both the client and Google, as the project included a collaboration with Google Cloud.
- The client asked for rapid development, with only 3 weeks of development time. Within 4 months Hafiz delivered everything, from business requirements (BRS) gathering to FAT on the production server.

## Registration & Reporting Platform (Unijaya, 2025 – present)
- Challenge: a large core module needed new forms and features, and dashboards had to handle many criteria types across in-house, external and reporting views.
- Solution: built a decoupled form-builder layer around the core module and designed a custom backend algorithm for multi-criteria dashboard logic.
- Impact: new features ship without touching core code; dashboards stay usable and easy to rebuild.

## Legacy Workflow System (Unijaya, 2025 – present)
- Challenge: new workflow logic had to be added to an old system without breaking it, and tester feedback loops were slow.
- Solution: integrated the new workflow carefully into the legacy codebase and introduced AI-assisted end-to-end (E2E) testing.
- Impact: under Hafiz's leadership the system passed UAT/FAT in a single session.

## Transport Management System (IMT Tech, 2023 – 2025)
Role: Developer, then Lead Developer for Phase 2.
- Challenge: manage 40+ vehicles and 2,000+ passengers with a complex prospect-to-passenger workflow and weekly rostering.
- Solution: built from scratch with a team of 3, with real-time tracking, status updates, notifications and multi-layered validation; led Phase 2 maintenance and enhancements.
- Scale: 2,000+ passengers on a mobile app, 40+ drivers, and 30+ staff in each of 16 branches. The system tracks 40 vehicles every second and sends onboarding and offboarding notifications to 2,000+ passengers.
- Impact: won Innovation of the Year 2024 in Singapore.
- Tech: Laravel, Vue.js, Node.js, GitLab.

## LaTeX Invoice Engine (IMT Tech, 2023 – 2025)
- Challenge: large clients needed invoices of 1,000+ pages generated quickly, including on legacy projects.
- Solution: implemented LaTeX as an alternative PDF generator and built a tailored wrapper package for legacy project requirements.
- Impact: 1,000+ page invoices generated in seconds; adopted by many large clients.

## Meeting room booking system (IMT Tech)
A customised booking system with adaptive working hours and days that manages 300+ meeting rooms across an 80+ level building.

## Side project: RainCheck
RainCheck (raincheck.hafizr.com) answers one question for a daily drive anywhere in Malaysia: will it rain on my route when I leave? It cuts the drive into ~5-minute stretches and forecasts each one for the moment you reach it. Five weather models vote on every stretch and live radar can raise or lower the call. It suggests the best time to leave and installs on a phone as a PWA with no account. Built with TypeScript, Vite, MapLibre GL, PHP and Playwright tests. Source: github.com/SirCoolMind/raincheck.

## Side project: PureCut
PureCut is an in-browser AI background remover. The ~45 MB AI model downloads once and runs on the device with WebGPU or CPU, so no image is uploaded. It has a Magic Brush for touch-ups and a Power User studio for edge tuning. Built with Vue.js, Vite, ONNX Runtime, WebGPU and WASM.

## Side project: NoteRecall
NoteRecall is a local-first meeting transcriber for Bahasa Melayu, English or both mixed. It uses Whisper large-v3 with speaker diarization to show who said what, plus an LLM-generated summary, and runs on your own computer with an optional Google Gemini cloud engine. Built with Python, FastAPI and Whisper.

## This portfolio and Mini-HR
Hafiz built this portfolio with Laravel and React (TypeScript, Tailwind CSS, Vite). Mini-HR, the assistant answering these questions, is his own retrieval-augmented (RAG) chatbot: his career facts are embedded as vectors, the closest ones are retrieved for each question, and a language model answers from them.
