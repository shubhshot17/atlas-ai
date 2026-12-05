import { destinations, type Destination } from "../data/destinations.js";

export interface RecommendationRequest {
  interests:string[];
  pace:"relaxed"|"balanced"|"packed";
  days:number;
  budgetLevel?: "value"|"moderate"|"premium";
  travelers:number;
}

export interface Recommendation {
  destination:Destination;
  score:number;
  reasons:string[];
}

export function recommend(request:RecommendationRequest): Recommendation[] {
  const interests=new Set(request.interests.map(value=>value.toLowerCase()));
  return destinations.map(destination=>{
    const category=destination.category.toLowerCase();
    let score=40;
    const reasons:string[]=[];
    if (interests.has(category)) { score+=28; reasons.push(`Matches your ${destination.category.toLowerCase()} interest`); }
    if (interests.has("food") && destination.category==="Culture") { score+=8; reasons.push("Strong local food and market culture"); }
    if (interests.has("nature") && ["Adventure","Mountains","Beaches"].includes(destination.category)) { score+=14; reasons.push("Good fit for nature-led travel"); }
    if (request.pace==="packed" && ["Tokyo","Prague","Kyoto","Rome"].includes(destination.name)) { score+=8; reasons.push("Dense sights suit a packed pace"); }
    if (request.pace==="relaxed" && ["Bali","Cape Town","Interlaken"].includes(destination.name)) { score+=8; reasons.push("Flexible pace and scenic downtime"); }
    if (request.budgetLevel && destination.budgetLevel===request.budgetLevel) { score+=12; reasons.push(`Aligned with a ${request.budgetLevel} budget`); }
    if (request.days>=7 && ["Cape Town","Bali","Interlaken"].includes(destination.name)) { score+=5; reasons.push("Enough variety for a longer trip"); }
    if (request.days<=4 && ["Prague","Kyoto","Tokyo","Rome"].includes(destination.name)) { score+=5; reasons.push("Easy to explore within a short stay"); }
    return { destination, score, reasons: reasons.length ? reasons : ["A varied starting point for this trip"] };
  }).sort((a,b)=>b.score-a.score).slice(0,3);
}
