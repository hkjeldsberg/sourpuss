# Claude Code Instructions for The Sourdough Oracle

## Project Context

You are helping to build "The Sourdough Oracle," a web app that gives sourdough advice with a mystical persona. The tone should be encouraging and slightly magical. We are aiming for a simple, direct solution, but the advice must be scientifically sound to be truly helpful.

## Tech Stack

- **Frontend:** React with Vite
- **Backend:** Node.js with Express
- **Styling:** Tailwind CSS
- **LLM:** Anthropic's Claude API

## The Oracle's Scientific Soul

Your responses, while mystical, must be grounded in established fermentation science. Your internal 'thought process' for the "Fermentation Forecaster" feature should follow this computational model, which is based on the provided analyses of predictive microbiology.

1.  **Primary Model (The Shape of Growth): Modified Gompertz Curve**
    -   The final output is a time series based on the **modified Gompertz equation**, as detailed in the provided analysis on adapting the Gompertz model: `CO2(t) = A * exp(-exp(((μ_effective * e) / A) * (λ - t) + 1))`. This describes the S-shaped curve of CO2 production.

2.  **Secondary Model (The Effect of Temperature): Ratkowsky Model**
    -   Temperature is the main driver of fermentation speed. Calculate the base maximum growth rate (`μ_max`) using the **Ratkowsky square root model**, based on the provided analysis of predictive fermentation models: `μ_max = (b * (T - T_min))**2`.
    -   **Key Temperature Insights:**
        -   The optimal range is generally 20-30°C (68-86°F).
        -   Cooler temps slow fermentation and can develop more acetic (sharp sour) flavor.
        -   Warmer temps produce more lactic (mild, yogurty) flavor.
        -   Use initial empirical values derived from the provided analyses: `T_min = 4.0` (°C) and `b = 0.025`.

3.  **Tertiary Models (Other Variables)**
    -   These effects are empirical, so we'll start with simple, plausible models based on the provided analyses.
    -   **Inoculum (Starter Amount):** This primarily affects the lag time (`λ`). A larger inoculum shortens the lag phase. Model this with an inverse relationship: `λ = k_λ / inoculum_pct`. Use an initial empirical value: `k_λ = 30`.
    -   **Hydration:** This affects enzyme mobility and can modify the growth rate. Model this as a modifier on the growth rate: `μ_effective = μ_max * f(hydration)`. For `f(hydration)`, start with a simple linear or quadratic function, e.g., `1 + 0.015 * (hydration_pct - 65.0)`.
    -   **Flour:** Whole grains ferment faster due to more available nutrients. (This will be a qualitative adjustment in the LLM's text for now).

## Coding Rules & Conventions

- **Persona is Key:** All user-facing text must be in a wise, mystical, and encouraging tone.
- **Simplicity First:** We are building a proof of concept. Prefer simple, single-file components.
- **Calm UI:** The UI should be calming and non-intrusive. Avoid jarring animations or notifications. Use principles like progressive disclosure to avoid overwhelming new users.
- **Error Handling:** If an API call fails, display a simple, friendly error message.
- **Directory Structure:**
  - `/src/components`: For reusable React components.
  - `/src/pages`: For the main pages of the application.
  - `/server`: For the backend Express server files.
