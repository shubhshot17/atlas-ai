import { test, expect } from '@playwright/test';

test('explores destinations and opens the trip planner', async ({page})=>{
  await page.goto('/explore');
  await expect(page.getByRole('heading',{name:'Explore destinations'})).toBeVisible();
  await page.getByRole('searchbox',{name:'Search destinations'}).fill('Kyoto');
  await expect(page.getByText('Kyoto',{exact:true})).toBeVisible();
  await expect(page.getByText('Kyoto',{exact:true})).toHaveCount(1);
  await page.goto('/plan');
  await expect(page.getByRole('heading',{name:'Plan a trip'})).toBeVisible();
});

test('public share route renders an unavailable-state or trip safely', async ({page})=>{
  await page.goto('/share/example-token');
  const loading = page.getByRole('heading',{name:'Loading trip'});
  await loading.waitFor({state:'hidden'});
  await expect(page.getByRole('heading',{name:'Trip unavailable'})).toBeVisible();
});
