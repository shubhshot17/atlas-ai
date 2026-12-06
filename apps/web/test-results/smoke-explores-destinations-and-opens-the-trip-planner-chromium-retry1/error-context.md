# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> explores destinations and opens the trip planner
- Location: e2e\smoke.spec.ts:3:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Kyoto', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Kyoto', { exact: true }) with timeout 5000ms
  - waiting for getByText('Kyoto', { exact: true })

```

```yaml
- link "Skip to content":
  - /url: "#main-content"
- banner:
  - link "AtlasAI home":
    - /url: /
    - text: AtlasAI
  - navigation "Primary":
    - link "Home":
      - /url: /
    - link "Explore":
      - /url: /explore
    - link "Plan a trip":
      - /url: /plan
    - link "Dashboard":
      - /url: /dashboard
  - button "Log in"
  - button "Sign up"
- main:
  - paragraph: Discover
  - heading "Explore destinations" [level=1]
  - paragraph: Search the destination catalogue by city, region, or country.
  - text: Search destinations
  - searchbox "Search destinations": Kyoto
  - button "All places"
  - button "Culture"
  - button "Adventure"
  - button "Beaches"
  - button "Mountains"
  - region "Could not load destinations":
    - heading "Could not load destinations" [level=3]
    - text: The request could not be completed.
- contentinfo:
  - link "AtlasAI home":
    - /url: /
    - text: AtlasAI
  - paragraph: Your World. Intelligently Explored.
  - paragraph: A travel planning companion for discovering destinations and building itineraries day by day.
  - navigation "Footer explore":
    - heading "Explore" [level=2]
    - list:
      - listitem:
        - link "Home":
          - /url: /
      - listitem:
        - link "Explore destinations":
          - /url: /explore
      - listitem:
        - link "Plan a trip":
          - /url: /plan
      - listitem:
        - link "Dashboard":
          - /url: /dashboard
  - navigation "Footer account":
    - heading "Account" [level=2]
    - list:
      - listitem:
        - link "Log in":
          - /url: /login
      - listitem:
        - link "Create an account":
          - /url: /register
  - paragraph: © 2026 AtlasAI. All rights reserved.
  - paragraph: Built with care for travelers.
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('explores destinations and opens the trip planner', async ({page})=>{
  4  |   await page.goto('/explore');
  5  |   await expect(page.getByRole('heading',{name:'Explore destinations'})).toBeVisible();
  6  |   await page.getByRole('searchbox',{name:'Search destinations'}).fill('Kyoto');
> 7  |   await expect(page.getByText('Kyoto',{exact:true})).toBeVisible();
     |                                                      ^ Error: expect(locator).toBeVisible() failed
  8  |   await expect(page.getByText('Kyoto',{exact:true})).toHaveCount(1);
  9  |   await page.goto('/plan');
  10 |   await expect(page.getByRole('heading',{name:'Plan a trip'})).toBeVisible();
  11 | });
  12 | 
  13 | test('public share route renders an unavailable-state or trip safely', async ({page})=>{
  14 |   await page.goto('/share/example-token');
  15 |   const loading = page.getByRole('heading',{name:'Loading trip'});
  16 |   await loading.waitFor({state:'hidden'});
  17 |   await expect(page.getByRole('heading',{name:'Trip unavailable'})).toBeVisible();
  18 | });
  19 | 
```