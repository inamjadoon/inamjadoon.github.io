---
title: "MenuMate: AI Agents That Check a School Menu for Each Child"
summary: Two tool-calling AI agents read a school canteen's weekly menu, compute nutrition from USDA data, flag allergens and propose a safe lunch order for each child, with safety rules enforced in code.
date: "2026-12"
status: completed
role: ""  # TODO(inam): your role, e.g. "Backend & AI agents · team of N"
areas: [llm, web]
tags: [LLM Agents, Tool Calling, Food Safety]
tech: [Python, FastAPI, Gemini function calling, USDA FoodData Central, JavaScript, Vercel]
links:
  github: https://github.com/inamjadoon/MenuMate
  demo: https://menumate-kappa.vercel.app/
image: /images/projects/menumate/demo.webp
hackathon: lablab-agent-stack-48-2026
featured: true
order: 3.5
---

## The problem
Parents pay for school lunch but only see a list of dish names. If a child has an allergy or the family avoids certain foods, someone has to check every dish, every week, by hand. The canteen has no easy way to check the nutrition of its own menu either.

## What it does
1. The canteen pastes next week's menu or uploads a photo of it.
2. The **Menu Agent** works out each dish's likely ingredients and portions, looks every ingredient up in **USDA FoodData Central**, adds up calories, protein, fat, sodium and more, flags allergens, gives each dish a green, yellow or red light and suggests concrete fixes.
3. The canteen manager approves the menu before parents see it.
4. A parent enters their child's profile once: age, allergies, foods to avoid, a goal.
5. The **Parent Agent** removes unsafe dishes, picks the best remaining dish for each day, proposes a pre-order and writes the parent a plain-language note.

## How the agents work
Each agent runs a tool-calling loop with Gemini: the model chooses a tool, Python runs it, and the result goes back to the model until the job is done. Every tool call is shown on screen.

- **The model never produces a nutrition number.** It only estimates ingredients and grams; the maths runs in Python on USDA data, and every ingredient keeps its USDA id so each number can be traced.
- **Safety lives in code, not in the prompt.** The allergy lock sits inside the `propose_order` tool: if the model tries to order a peanut dish for a peanut-allergic child, the tool refuses and the model must choose again.
- **People make the decisions.** The canteen approves the menu and the parent confirms the order.

## Results
- On a 15-dish, 5-day menu the Menu Agent made 20 tool calls and finished in about 25–45 seconds; the Parent Agent planned a week in about 4 seconds.
- Reading a photo of a 6-dish menu worked end to end.
- Testing caught and fixed real failure cases: USDA search ranking ("tomato" → "tomato powder"), "peanut butter" flagged as milk, and pork synonyms such as ham slipping past the avoid filter.
