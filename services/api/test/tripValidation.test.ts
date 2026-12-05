import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";

process.env.NODE_ENV = "test";
process.env.FRONTEND_ORIGINS = "https://web.example";

const { default: app } = await import("../src/app.js");

const withServer = async (run: (baseUrl: string) => Promise<void>): Promise<void> => {
  const server = app.listen(0);
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address !== "string");

  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });
  }
};

test("valid trip creation requests pass validation", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/trips`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destination: "  Kyoto ",
        startDate: "2027-04-10",
        endDate: "2027-04-14",
        travelers: 2,
      }),
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      status: "valid",
      trip: {
        destination: "Kyoto",
        startDate: "2027-04-10",
        endDate: "2027-04-14",
        travelers: 2,
      },
    });
  });
});

test("invalid trip creation requests return field-level errors", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/trips`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destination: "  ",
        startDate: "2027-02-30",
        endDate: "2027-02-20",
        travelers: 0,
      }),
    });

    const payload = await response.json();

    assert.equal(response.status, 400);
    assert.equal(payload.error.code, "VALIDATION_ERROR");
    assert.deepEqual(
      payload.error.details.map((issue: { field: string }) => issue.field).sort(),
      ["destination", "endDate", "startDate", "travelers"],
    );
    assert.ok(payload.error.details.some((issue: { field: string; message: string }) =>
      issue.field === "endDate" && issue.message === "End date must be after start date.",
    ));
  });
});

test("v1 trip creation, update, and delete complete a CRUD flow", async () => {
  await withServer(async (baseUrl) => {
    const create = await fetch(`${baseUrl}/api/v1/trips`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        destinationId:"dst_kyoto",
        name:"Spring in Kyoto",
        startDate:"2027-04-10",
        endDate:"2027-04-14",
        travelers:2,
        pace:"balanced",
        interests:["Culture","Food"],
      }),
    });
    assert.equal(create.status,201);
    const created = await create.json();
    assert.equal(created.data.destinationName,"Kyoto");

    const update = await fetch(`${baseUrl}/api/v1/trips/${created.data.id}`, {
      method:"PATCH",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        name:"Kyoto and Nara",
        itinerary:[{id:"item_1",day:1,title:"Fushimi Inari",time:"08:00",notes:"Start early"}],
      }),
    });
    assert.equal(update.status,200);
    const updated = await update.json();
    assert.equal(updated.data.name,"Kyoto and Nara");
    assert.equal(updated.data.itinerary[0].title,"Fushimi Inari");

    const remove = await fetch(`${baseUrl}/api/v1/trips/${created.data.id}`, {method:"DELETE"});
    assert.equal(remove.status,204);

    const missing = await fetch(`${baseUrl}/api/v1/trips/${created.data.id}`);
    assert.equal(missing.status,404);
  });
});

test("destination recommender ranks matching catalogue destinations", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/v1/recommendations`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        interests:["Culture","Food"],
        pace:"balanced",
        days:4,
        travelers:2,
      }),
    });
    assert.equal(response.status,200);
    const payload = await response.json();
    assert.ok(payload.data.length <= 3);
    assert.ok(payload.data[0].score >= payload.data[payload.data.length - 1].score);
    assert.ok(payload.data.every((item: { reasons:string[] }) => item.reasons.length > 0));
  });
});

test("trip collaborators can be invited and removed", async () => {
  await withServer(async (baseUrl) => {
    const create = await fetch(`${baseUrl}/api/v1/trips`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        destinationId:"dst_prague",
        name:"Prague collaboration",
        startDate:"2027-05-10",
        endDate:"2027-05-14",
        travelers:2,
      }),
    });
    assert.equal(create.status,201);
    const created = await create.json();

    const invite = await fetch(`${baseUrl}/api/v1/trips/${created.data.id}/collaborators`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({email:"Traveler@example.com",role:"editor"}),
    });
    assert.equal(invite.status,201);
    const shared = await invite.json();
    assert.equal(shared.data.collaborators[0].email,"traveler@example.com");
    assert.equal(shared.data.collaborators[0].role,"editor");

    const remove = await fetch(`${baseUrl}/api/v1/trips/${created.data.id}/collaborators/traveler%40example.com`, {method:"DELETE"});
    assert.equal(remove.status,200);
  });
});

test("public trip links can be enabled, viewed, and revoked", async () => {
  await withServer(async (baseUrl) => {
    const create=await fetch(`${baseUrl}/api/v1/trips`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({destinationId:"dst_bali",name:"Bali share",startDate:"2027-06-10",endDate:"2027-06-14",travelers:2})});
    assert.equal(create.status,201);
    const created=await create.json();

    const share=await fetch(`${baseUrl}/api/v1/trips/${created.data.id}/share`,{method:"POST"});
    assert.equal(share.status,201);
    const sharePayload=await share.json();
    const token=sharePayload.data.shareToken;
    assert.ok(token.length>=20);

    const publicView=await fetch(`${baseUrl}/api/v1/share/${token}`);
    assert.equal(publicView.status,200);
    const publicPayload=await publicView.json();
    assert.equal(publicPayload.data.name,"Bali share");
    assert.equal("expenses" in publicPayload.data,false);
    assert.equal("collaborators" in publicPayload.data,false);

    const revoke=await fetch(`${baseUrl}/api/v1/trips/${created.data.id}/share`,{method:"DELETE"});
    assert.equal(revoke.status,204);
  });
});

test("Rome, Italy destination is available with exciting places to visit", async () => {
  await withServer(async (baseUrl) => {
    const listRes = await fetch(`${baseUrl}/api/v1/destinations?q=rome`);
    assert.equal(listRes.status, 200);
    const listPayload = await listRes.json();
    const rome = listPayload.data.find((d: { id: string }) => d.id === "dst_rome");
    assert.ok(rome, "Rome destination should exist");
    assert.equal(rome.country, "Italy");
    assert.ok(rome.highlights.length >= 5, "Rome should have multiple exciting places/highlights");
    assert.ok(rome.highlights.some((h: string) => h.includes("Colosseum")), "Rome highlights should include Colosseum");

    const detailRes = await fetch(`${baseUrl}/api/v1/destinations/dst_rome`);
    assert.equal(detailRes.status, 200);
    const detailPayload = await detailRes.json();
    assert.equal(detailPayload.data.name, "Rome");
    assert.equal(detailPayload.data.country, "Italy");
  });
});
