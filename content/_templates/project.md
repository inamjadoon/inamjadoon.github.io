---
# Copy to content/projects/<short-name>.md — the file name becomes the page URL (/projects/<short-name>)
title: "Project Name: One-line Hook"   # quotes needed because of the colon
summary: One or two sentences shown on the card. What it does and why it matters.
date: "2027-03"            # "YYYY", "YYYY-MM" or "YYYY-MM-DD"
status: completed          # completed | ongoing
role: Lead Developer · team of 3
areas: [ml, web]          # ids from content/areas.json (first = main area); add a new area there if needed
tags: [Tag One, Tag Two]
tech: [Python, PyTorch, FastAPI]
links:
  github: https://github.com/inamjadoon/repo
  demo: ""                 # live app URL, or leave ""
  devpost: ""
  paper: ""
  video: ""
image: ""                  # cover image, shown at the top of the project page (not on the home page)
gallery: []               # more screenshots for the project page. Easiest: python scripts/add-images.py <short-name> "My shot.png" ... then paste what it prints
hackathon: ""              # slug of a file in content/hackathons/ if built at a hackathon
featured: false            # true = shown on the home page
order: 100                 # lower = earlier; leave 100 to sort by date
---

## The problem
Why this project exists.

## What I built
- Key contribution with a number if you have one.
- Another contribution.

## Results
What happened: accuracy, users, awards, lessons.
