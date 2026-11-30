export interface Destination {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  description: string;
  category: string;
  budgetLevel: "value" | "moderate" | "premium";
  bestTime: string;
  highlights: string[];
  image: { src: string; alt: string };
  location: { latitude: number; longitude: number };
  isSample: true;
}

export const destinations: Destination[] = [
  { id:"dst_kyoto", name:"Kyoto", country:"Japan", countryCode:"JP", description:"Temple gardens, wooden machiya streets, and a slow food scene along the Kamo river.", category:"Culture", budgetLevel:"moderate", bestTime:"March to May and October to November", highlights:["Walk the Fushimi Inari trails","Explore Higashiyama at sunrise","Taste the Nishiki market"], image:{src:"https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=75",alt:"A path lined with vermilion torii gates climbing a wooded hillside."}, location:{latitude:35.0116,longitude:135.7681}, isSample:true },
  { id:"dst_prague", name:"Prague", country:"Czechia", countryCode:"CZ", description:"A river city of bridges and red rooftops, with a castle district that rewards walking.", category:"Culture", budgetLevel:"value", bestTime:"April to June and September", highlights:["Cross Charles Bridge before 8am","Climb to Prague Castle","Explore Letna's viewpoints"], image:{src:"https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=1200&q=75",alt:"Charles Bridge spanning the Vltava river toward Prague Castle."}, location:{latitude:50.0755,longitude:14.4378}, isSample:true },
  { id:"dst_capetown", name:"Cape Town", country:"South Africa", countryCode:"ZA", description:"Table Mountain trails, a working harbour, and cold Atlantic beaches on the Cape peninsula.", category:"Adventure", budgetLevel:"moderate", bestTime:"November to March", highlights:["Hike Lion's Head","Cycle Chapman's Peak","Visit the V&A Waterfront"], image:{src:"https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1200&q=75",alt:"Table Mountain rising behind the Cape Town shoreline at sunset."}, location:{latitude:-33.9249,longitude:18.4241}, isSample:true },
  { id:"dst_tokyo", name:"Tokyo", country:"Japan", countryCode:"JP", description:"Dense neighbourhoods of neon and transit, where every district feels like a new city.", category:"Culture", budgetLevel:"moderate", bestTime:"March to May and October to November", highlights:["Eat through a Shinjuku alley","Walk Asakusa and Senso-ji","See the view from Shibuya"], image:{src:"https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=75",alt:"A busy neon-lit shopping street in Tokyo at dusk."}, location:{latitude:35.6762,longitude:139.6503}, isSample:true },
  { id:"dst_bali", name:"Bali", country:"Indonesia", countryCode:"ID", description:"Temple terraces, volcanic ridges, surf towns, and warm evenings by the rice fields.", category:"Beaches", budgetLevel:"value", bestTime:"April to October", highlights:["Sunrise at Mount Batur","Walk Sidemen's rice terraces","Surf at Uluwatu"], image:{src:"https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=75",alt:"A Balinese temple gate rising above lush tropical greenery."}, location:{latitude:-8.3405,longitude:115.0920}, isSample:true },
  { id:"dst_interlaken", name:"Interlaken", country:"Switzerland", countryCode:"CH", description:"A compact alpine base between blue lakes and high trails across the Bernese Oberland.", category:"Mountains", budgetLevel:"premium", bestTime:"June to September", highlights:["Walk the shores of Lake Brienz","Take a train toward Jungfraujoch","Hike Harder Kulm"], image:{src:"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=75",alt:"Snow-covered alpine mountains above a green valley."}, location:{latitude:46.6863,longitude:7.8632}, isSample:true },
];
