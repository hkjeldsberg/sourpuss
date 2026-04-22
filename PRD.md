# Product Requirements Document (PRD): The Sourdough Oracle

### 1. Overview & Vision

The Sourdough Oracle is a web application designed to demystify and celebrate the art of sourdough baking. It acts as a wise, slightly eccentric "oracle" that provides bakers of all levels with guidance, troubleshooting tips, and creative ideas for their sourdough journey. The application will leverage a large language model (LLM) to generate its responses, embodying a unique and engaging persona. The goal is to create a delightful tool that feels less like a sterile calculator and more like a conversation with a seasoned, mystical baker. This experience must be rooted in the fundamental scientific principles of fermentation to ensure its advice is genuinely helpful. The entire user experience will be guided by the principles of calm technology, providing information without demanding constant attention or creating anxiety, thereby serving as a supportive partner in the kitchen.

### 2. Target Audience: The Sourdough Spectrum

Understanding the baker's emotional journey is the first step to creating a truly helpful tool. The application must cater to the distinct psychological needs of its users at each stage of their craft.

*   **The Novice: "The Anxious Beginner" / "The Starter Summoner"**
    *   **Profile:** New to sourdough, drawn by beautiful loaves on social media but quickly overwhelmed by the complexity. They follow recipes precisely but lack the intuition to adapt to unexpected variables.
    *   **Psychological Pain Points & Anxieties:** Their primary emotion is fear. They suffer from "starter anxiety," the fear of "killing" the living entity they are now responsible for. The process feels like an unforgiving "precision game." They are paralyzed by contradictory online advice and unfamiliar jargon, and their biggest dread is producing an inedible "brick" after hours of effort. This often leads to cycles of hope and despair.

*   **The Intermediate: "The Developing Enthusiast" / "The Dough Whisperer"**
    *   **Profile:** This baker has a few successful loaves under their belt and is now focused on achieving consistency and improvement. They are motivated to understand the "why" behind the process and experiment with variables like hydration and flour types.
    *   **Psychological Pain Points & Anxieties:** Their main struggle is with frustrating inconsistency. They have trouble "reading the dough" and feel uncertain about critical stages like bulk fermentation. They may experience burnout or "dough indifference" when a bake fails unexpectedly. Their anxiety is often tied to achieving specific aesthetic goals, like a perfect "ear" or an open crumb, seen in idealized online images.

*   **The Expert: "The Master Crafter" / "The Loaf Architect"**
    *   **Profile:** A seasoned baker with a deep, intuitive understanding of the fermentation process. For them, baking is a craft to be perfected, focusing on fine-tuning variables for specific, repeatable outcomes.
    *   **Psychological Pain Points & Anxieties:** Their anxieties are rooted in precision, control, and creative expression. They worry about hitting exact dough temperatures to influence flavor profiles (e.g., cooler for acetic tang, warmer for lactic mildness). They can experience creative blocks or the pressure to innovate, and for those who bake at scale, maintaining consistency is a major stressor.

### 3. User Stories

*   **As a novice baker, I want to ask the Oracle for a simple, step-by-step beginner's recipe so that I can bake my first successful loaf and overcome my fear of failure.**
*   **As an intermediate baker, I want to describe my "sourdough problem" (e.g., "my crumb is too dense") to the Oracle and receive a mystical yet practical diagnosis to improve my consistency.**
*   **As an intermediate baker, I want to input my dough temperature, hydration, and starter amount to get a more accurate prediction on my bulk fermentation time, reducing my uncertainty.**
*   **As any user, I want to ask the Oracle for a "daily bread prophecy" for a creative baking idea or a philosophical musing related to the mindful practice of baking.**
*   **As a novice baker, I want to ask about my starter's health (e.g., "it's not bubbly") and get reassuring advice on how to revive it, calming my "starter anxiety".**
*   **As an expert baker, I want to ask the Oracle for interesting flavor combinations or advanced techniques to overcome a creative block.**
*   **As a user, I want the interface to be beautiful and slightly mysterious, enhancing the "oracle" experience while remaining calm and non-intrusive.**

### 4. Core Features

#### 4.1. The Oracle's Chamber
This is the main interface where users interact with the Sourdough Oracle.
*   **Input Field:** A text area for users to type their questions. It will include optional fields for key variables like temperature, hydration, and starter inoculum size to improve prediction accuracy.
*   **Response Area:** A space where the Oracle's wisdom is revealed with a subtle, non-distracting animation.
*   **Persona-Driven Responses:** All text generated by the LLM will be in the persona of the Sourdough Oracle: wise, a bit cryptic, but always helpful and encouraging.

#### 4.2. UI/UX Principles: Calm Technology
The application's design will be guided by calm technology principles to create a supportive, anxiety-reducing baking partner.
*   **Minimal Attention & Peripheral Awareness:** The interface will be clean and focused, providing information that can be understood at a glance without demanding the user's full attention.
*   **Progressive Disclosure for Novices:** The interface will default to a simplified view for beginners, showing only the next actionable step. A glossary and advanced options will be available but not intrusive, preventing information overload.
*   **Ambient Data for Intermediates:** The app can use the periphery by displaying ambient charts of predicted fermentation progress, helping users build intuition by correlating data with the visual state of their dough.
*   **Non-Intrusive Notifications:** Instead of jarring alerts, the app will use subtle visual cues (e.g., a slowly filling progress bar, a gentle color shift) to indicate progress.
*   **Inform and Create Calm:** The goal is to reduce baking anxiety by providing just enough helpful information at the right time, transforming the app into an intelligent assistant.

#### 4.3. The Oracle's Knowledge Base (Scientific Foundation)
While the Oracle's delivery is mystical, its advice is rooted in the science of fermentation kinetics. The LLM's responses will be guided by a multi-layered predictive modeling approach.

*   **Primary Model (Growth Over Time): The Modified Gompertz Equation**
    *   The Oracle understands that microbial growth and CO2 production follow a predictable sigmoidal (S-shaped) curve, which can be described by the **modified Gompertz equation**: `CO2(t) = A * exp(-exp(((μ_effective * e) / A) * (λ - t) + 1))`.
    *   This model describes the cumulative CO2 production over time (`t`) using three key parameters: the lag phase (`λ`), the maximum production rate (`μ_effective`), and the maximum potential CO2 production (`A`).

*   **Secondary Model (Effect of Temperature): The Ratkowsky Square Root Model**
    *   To make the Gompertz model predictive, we must define how its parameters change with environmental conditions. Temperature is the most critical driver.
    *   The **Ratkowsky square root model** is a well-established secondary model used to quantify the effect of temperature on the maximum specific growth rate (μ_max).
    *   The basic equation is: **√μ_max = b(T - T_min)**. An extended version can cover the full biokinetic temperature range: **√μ_max = b(T - T_min)[1 - exp(c(T - T_max))]**.
    *   **Model Parameters:**
        *   **μ_max**: The maximum specific growth rate, which corresponds to `μ` in the Gompertz model.
        *   **T**: The ambient or dough temperature in Celsius, the key user input.
        *   **T_min**: The theoretical minimum temperature for growth. For sourdough microbes, this is likely in the **-2°C to 8°C** range. A practical starting value is **4.0°C**.
        *   **T_max**: The theoretical maximum temperature for growth. For sourdough yeasts, this is around **35-45°C**.
        *   **b** & **c**: Regression coefficients that define the curve's shape. The 'b' coefficient is a key constant, with reported values for similar microbes around 0.11, though a starting value of **0.025** is a practical choice for implementation.

*   **Tertiary Models (Effects of Inoculum and Hydration)**
    *   These effects are highly dependent on the specific starter and flour, so they must be modeled empirically. The following are plausible starting models.
    *   **Inoculum Size (I):** The amount of starter used primarily affects the lag time (λ). A larger inoculum leads to a shorter lag phase. This can be modeled with a simple inverse relationship:
        > **λ = k_λ / Inoculum_%**
        *   Where `k_λ` is an empirical constant to be determined.
    *   **Hydration (H):** Represented as water activity (a_w), this affects microbial mobility and metabolic activity. Higher hydration can accelerate fermentation. This can be modeled as a modifier function on the growth rate:
        > **μ_effective = μ_max * f(hydration)**
        *   Where `f(hydration)` is an empirical function, for example, a linear model like `1 + k_h * (hydration_pct - base_hydration)` or a quadratic model to represent an optimal hydration level.

### 5. Technical Requirements

*   **Frontend:** A responsive web interface built with a modern JavaScript framework (e.g., React, Vue, or Svelte).
*   **Backend:** A server-side component (e.g., using Node.js with Express) to handle API requests to the LLM.
*   **LLM Integration:** The backend will securely communicate with an LLM API (e.g., Anthropic's Claude), sending dynamically constructed prompts that include user-provided variables (T, H, I) to generate scientifically-grounded advice.
*   **Styling:** A unique, mystical theme aligned with calm technology principles, achievable with a framework like Tailwind CSS and custom styling.

#### 5.1. Predictive Modeling: The "Fermentation Forecaster"
*   **Goal:** Implement a "Fermentation Forecaster" to provide personalized predictions for fermentation timelines (CO2 production curves).
*   **Computational Process:**
    1.  **Define Inputs:** The function will take `temperature`, `hydration_pct`, `inoculum_pct`, and a `time_array` as inputs.
    2.  **Calculate Base Growth Rate (μ_max):** Use the **Ratkowsky model** (`μ_max = (b * (T - T_min))**2`) to calculate the maximum specific growth rate from the user-inputted temperature.
    3.  **Calculate Lag Phase (λ):** Use the **inverse relationship model** (`λ = k_λ / inoculum_pct`) to calculate the lag phase from the user-inputted inoculum percentage.
    4.  **Adjust for Hydration:** Calculate an effective growth rate (`μ_effective`) by applying a modifier function based on the user-inputted hydration percentage (`μ_effective = μ_max * f(hydration)`). The total CO2 potential (`A`) can also be adjusted similarly.
    5.  **Generate Time Series:** Integrate the calculated parameters (`A`, `μ_effective`, `λ`) into the **modified Gompertz equation** and solve it for each point in the `time_array` to generate the predicted CO2 production curve.

#### 5.2. Long-Term Vision
*   **Ambient Kitchen Device:** As a future extension, a dedicated, voice-first ambient device could further embody calm technology principles. This would require an **ESP32 microcontroller**, a non-intrusive **e-ink display**, a **far-field microphone array**, and **haptics** for non-visual feedback. The voice user interface (VUI) would need to be adaptable, context-aware, and multimodal.
*   **Baking Simulation ('CFD-lite'):** A highly advanced future feature could involve modeling the baking phase itself. This would use simplified 'CFD-lite' models to predict physical outcomes.
    *   **Heat Transfer:** A 1D heat equation model could simulate temperature penetration into the dough.
    *   **Oven Spring:** A lumped parameter model could relate internal gas pressure (from CO2 and water vapor) to dough expansion against its changing viscosity (`η(T)`) to predict total oven spring.
    *   **Crumb Proxies:** While direct crumb structure prediction is not feasible with this approach, the model could estimate average porosity as a proxy.

### 6. Success Metrics

*   **User Engagement:** Number of daily active users and average queries per session.
*   **User Satisfaction:** Positive feedback and reviews citing reduced anxiety and increased baking success.
*   **Retention:** Percentage of users who return to the app for subsequent bakes.
*   **Advice Accuracy:** Low rate of user-reported unhelpful advice, especially for predictions using user-provided variables.
