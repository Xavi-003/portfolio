# Antony Xavier - Senior Full Stack Developer & Freelance Software Engineer

[![Deploy](https://github.com/Xavi-003/portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/Xavi-003/portfolio/actions/workflows/deploy.yml)
[![Release](https://github.com/Xavi-003/portfolio/actions/workflows/release.yml/badge.svg)](https://github.com/Xavi-003/portfolio/actions/workflows/release.yml)
[![GitHub release](https://img.shields.io/github/v/release/Xavi-003/portfolio?include_prereleases)](https://github.com/Xavi-003/portfolio/releases)
[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://Xavi-003.github.io/portfolio/)

A modern, high-performance portfolio and freelance software engineering hub built with React 19, Next.js architecture principles, Tailwind CSS, Framer Motion, and a Gemini-powered AI Assistant.

## 🚀 Freelance & Consulting Services

- **Startup MVP Rapid Engineering**: Production-grade MVP builds in 2–4 weeks (React, Next.js, Node.js, Python FastAPI).
- **Full-Stack Web Applications**: High-concurrency, responsive web applications and PWAs.
- **Cloud Architecture & DevOps**: Docker containerization, Kubernetes orchestration, AWS / GCP infrastructure, and CI/CD pipelines.
- **Real-Time & WebRTC Systems**: Low-latency WebSocket signaling engines and P2P encrypted chat applications.
- **Algorithmic Trading & FinTech Bots**: Custom quantitative trading engines (Grid, DCA, Arbitrage).

📧 **Contact / Hire**: [xavier.developer03@gmail.com](mailto:xavier.developer03@gmail.com) | [LinkedIn Profile](https://www.linkedin.com/in/antony-xavier-4b5019333/)

---

## 📥 Download Desktop App

Get the native desktop application for your platform:

[![Download for Windows](https://img.shields.io/badge/Windows-Download-blue?logo=windows)](https://github.com/Xavi-003/portfolio/releases/latest)
[![Download for Linux](https://img.shields.io/badge/Linux-Download-orange?logo=linux)](https://github.com/Xavi-003/portfolio/releases/latest)

**Available formats:**
- Windows: `.exe` installer
- Linux: `.AppImage` (portable) or `.deb` (Debian/Ubuntu)


## Features

-   **Morphing UI**: Fluid state-based animations using Framer Motion.
-   **AI Assistant**: Integrated Gemini-powered chatbot to answer questions about technical skills, project architectures, and freelance inquiries.
-   **Interactive Projects Showcase**: Real-time project inspection with live demos and metrics (Vortex, Mini Games Arcade, Spot/Futures Platform, AlgoBot Prime).
-   **LLM Ready**: Full `llms.txt` and semantic structured metadata support for AI search engines.
-   **Responsive & Fast**: Fully optimized for all devices with 100% SEO metrics.

## Tech Stack

-   **Frontend**: React 19, TypeScript, Vite
-   **Styling**: Tailwind CSS
-   **Animations**: Framer Motion
-   **AI Engine**: Google Gemini API (`@google/genai`)
-   **Icons**: Lucide React

## Getting Started

### Prerequisites

-   Node.js (v20+ recommended)
-   npm

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/Xavi-003/portfolio.git
    cd portfolio
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Set up Environment Variables:
    -   Create a `.env` file in the root directory.
    -   Add your Gemini API key:
        ```env
        VITE_API_KEY=your_gemini_api_key_here
        ```

4.  Run the development server:
    ```bash
    npm run dev
    ```

## Deployment

This project is configured to deploy to **GitHub Pages** using GitHub Actions.

1.  Push your changes to the `main` branch.
2.  The GitHub Action defined in `.github/workflows/deploy.yml` will automatically build and deploy the site.
3.  Ensure your repository Settings > Pages source is set to **GitHub Actions**.

## License

MIT
