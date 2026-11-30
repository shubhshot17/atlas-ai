import { appEnv } from '@/config/env';

export interface Destination {
  id:string;
  name:string;
  country:string;
  countryCode:string;
  description:string;
  category:string;
  budgetLevel:'value'|'moderate'|'premium';
  bestTime:string;
  highlights:string[];
  image:{src:string;alt:string};
  location:{latitude:number;longitude:number};
  isSample:true;
}

export interface Trip {
  id:string;
  name:string;
  destinationId:string;
  destinationName:string;
  startDate:string;
  endDate:string;
  travelers:number;
  pace:'relaxed'|'balanced'|'packed';
  interests:string[];
  status:'planning'|'upcoming'|'completed';
  budgetEstimate:number;
  budgetLimit:number;
  currency:string;
  expenses:{id:string;category:'stay'|'transport'|'food'|'activities'|'shopping'|'other';description:string;amount:number;date:string}[];
  ownerId:string;
  collaborators:{email:string;role:'viewer'|'editor'}[];
  shareToken?:string|null;
  itinerary:{id:string;day:number;title:string;time:string;notes:string}[];
  createdAt:string;
  updatedAt:string;
}

export interface Recommendation {
  destination:Destination;
  score:number;
  reasons:string[];
}

const base = appEnv.apiBaseUrl;
let accessToken: string | undefined;

export function setApiAccessToken(token: string | undefined) {
  accessToken = token;
}

async function request<T>(path:string, init?:RequestInit): Promise<T> {
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers:{
      'Content-Type':'application/json',
      ...(accessToken ? {Authorization:`Bearer ${accessToken}`} : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    let message = 'The request could not be completed.';
    try {
      const payload = await response.json();
      message = payload?.error?.message ?? message;
    } catch {
      // Preserve the generic request message when the error body is not JSON.
    }
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export const api = {
  destinations: (params = '') => request<{data:Destination[];page:unknown}>(`/api/v1/destinations${params}`),
  destination: (id:string) => request<{data:Destination}>(`/api/v1/destinations/${id}`),
  trips: () => request<{data:Trip[]}>(`/api/v1/trips`),
  trip: (id:string) => request<{data:Trip}>(`/api/v1/trips/${id}`),
  createTrip: (body:Record<string, unknown>) => request<{data:Trip}>('/api/v1/trips',{method:'POST',body:JSON.stringify(body)}),
  updateTrip: (id:string, body:Record<string, unknown>) => request<{data:Trip}>(`/api/v1/trips/${id}`,{method:'PATCH',body:JSON.stringify(body)}),
  deleteTrip: (id:string) => request<void>(`/api/v1/trips/${id}`,{method:'DELETE'}),
  recommendations: (body:Record<string, unknown>) => request<{data:Recommendation[]}>('/api/v1/recommendations',{method:'POST',body:JSON.stringify(body)}),
  addCollaborator: (id:string, body:{email:string;role:'viewer'|'editor'}) => request<{data:Trip}>(`/api/v1/trips/${id}/collaborators`,{method:'POST',body:JSON.stringify(body)}),
  removeCollaborator: (id:string,email:string) => request<{data:Trip}>(`/api/v1/trips/${id}/collaborators/${encodeURIComponent(email)}`,{method:'DELETE'}),
  enableShare: (id:string) => request<{data:{shareToken:string;publicUrl:string}}>(`/api/v1/trips/${id}/share`,{method:'POST'}),
  revokeShare: (id:string) => request<void>(`/api/v1/trips/${id}/share`,{method:'DELETE'}),
  publicTrip: (token:string) => request<{data:Trip}>(`/api/v1/share/${encodeURIComponent(token)}`),
};
