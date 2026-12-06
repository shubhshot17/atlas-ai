# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> public share route renders an unavailable-state or trip safely
- Location: e2e\smoke.spec.ts:13:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.goto: Test timeout of 30000ms exceeded.
Call log:
  - navigating to "http://localhost:5173/share/example-token", waiting until "load"

```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('explores destinations and opens the trip planner', async ({page})=>{
  4  |   await page.goto('/explore');
  5  |   await expect(page.getByRole('heading',{name:'Explore destinations'})).toBeVisible();
  6  |   await page.getByRole('searchbox',{name:'Search destinations'}).fill('Kyoto');
  7  |   await expect(page.getByText('Kyoto',{exact:true})).toBeVisible();
  8  |   await expect(page.getByText('Kyoto',{exact:true})).toHaveCount(1);
  9  |   await page.goto('/plan');
  10 |   await expect(page.getByRole('heading',{name:'Plan a trip'})).toBeVisible();
  11 | });
  12 | 
  13 | test('public share route renders an unavailable-state or trip safely', async ({page})=>{
> 14 |   await page.goto('/share/example-token');
     |              ^ Error: page.goto: Test timeout of 30000ms exceeded.
  15 |   const loading = page.getByRole('heading',{name:'Loading trip'});
  16 |   await loading.waitFor({state:'hidden'});
  17 |   await expect(page.getByRole('heading',{name:'Trip unavailable'})).toBeVisible();
  18 | });
  19 | 
```