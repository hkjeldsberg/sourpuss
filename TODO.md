# Sourdough Oracle - TODO List

### Phase 1: Minimum Viable Product (MVP)

- [ ] Set up the basic project structure for a React (Vite) and Node.js (Express) application.
- [ ] Create the main UI component, "The Oracle's Chamber," with a text input and a response display area.
- [ ] Style the main UI with Tailwind CSS to create a simple, mystical theme based on calm technology principles.
- [ ] Set up the backend Express server with a single API endpoint (e.g., `/ask-oracle`).
- [ ] Integrate the backend with the Claude API.
- [ ] Write an initial system prompt for Claude that establishes the "Sourdough Oracle" persona and incorporates basic scientific principles.
- [ ] Connect the frontend to the backend so a user's question is sent to the Oracle and the response is displayed.

### Phase 2: Fermentation Forecaster Implementation

- [ ] Add optional input fields to the UI for Temperature (°C), Hydration (%), and Inoculum (%).
- [ ] **Implement Core Predictive Functions (in a new `/src/utils/forecaster.js` file):**
    - [ ] `calculate_mu_max(T, b, T_min)`: Implements the Ratkowsky model.
    - [ ] `get_lag_phase(inoculum_pct, k_lambda)`: Implements the inverse model for lag phase.
    - [ ] `get_hydration_effect_on_rate(hydration_pct)`: Implements a placeholder linear or quadratic model for hydration's effect.
    - [ ] `modified_gompertz(t, A, mu, lam)`: Implements the Gompertz equation itself.
- [ ] **Create the Main Forecaster Function:**
    - [ ] `fermentation_forecaster(temperature, hydration_pct, inoculum_pct, time_array)`: A function that integrates all the above models to output a CO2 production time series.
    - [ ] Define and use initial empirical constants (`b`, `T_min`, `k_lambda`, `A_base`, etc.).
- [ ] Integrate the `fermentation_forecaster` into the UI, displaying the predicted curve on a simple chart.
- [ ] Refine the Claude prompt to use the forecaster's output for more tailored advice (e.g., "Your dough will reach its peak in approximately X hours").

### Phase 3: Feature Enhancements & Refinement

- [ ] Improve the UI with subtle animations and progressive disclosure for novice users.
- [ ] Add example prompts on the main page to guide users.
- [ ] Create a simple "About" page explaining the project's philosophy and the science behind the forecaster.
- [ ] Implement a "Daily Bread Prophecy" button for a random piece of advice.

### Phase 4: Future Scope

- [ ] **Long-Term Vision:** Draft a concept document for a potential future ambient hardware device based on calm technology principles.
- [ ] **Advanced Simulation R&D:** Research implementing 'CFD-lite' models for the baking phase to predict oven spring and average porosity as a highly advanced feature.
