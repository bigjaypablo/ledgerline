import type { ListItem } from "@/lib/editorial/opportunities";
import { projectStatus, type Campaign, type TaskType } from "@/lib/editorial/opportunity-types";

type Seed = [string, string, string, TaskType[], Campaign["rewardStatus"], Campaign["capital"], number];

const SEEDS: Seed[] = [
  ["Nimbus", "Ethereum", "DeFi", ["airdrop", "bridge"], "confirmed", "gas_only", 15],
  ["Orbit Forge", "Solana", "Infrastructure", ["testnet", "node"], "potential", "none", 30],
  ["Lumen Pay", "Base", "Payments", ["ambassador", "social"], "none", "none", 45],
  ["Quarry", "Arbitrum", "DeFi", ["ico"], "confirmed", "funds_at_risk", 20],
  ["Tidepool", "Sui", "DeFi", ["airdrop", "liquidity", "trading"], "rewards_available", "funds_at_risk", 10],
  ["Pixel Harbor", "Polygon", "Gaming", ["nft", "quests"], "potential", "gas_only", 25],
  ["Relay Nine", "Ethereum", "Infrastructure", ["testnet", "form"], "snapshot", "none", 12],
  ["Mosaic ID", "Base", "Identity", ["airdrop", "social", "referral"], "potential", "none", 8],
  ["Kiln Labs", "Solana", "Tools", ["ambassador"], "none", "none", 60],
  ["Driftwood", "Arbitrum", "DeFi", ["airdrop", "staking"], "distributed", "funds_at_risk", 15],
];

export const DEMO_PROJECTS: ListItem[] = SEEDS.map(([name, chain, category, tasks, reward, capital, minutes], i) => {
  const campaigns: Campaign[] = [{
    id: "demo", title: "Demo campaign", explanation: "Placeholder only.",
    activity: tasks.includes("testnet") ? "testnet" : "mainnet", tasks,
    rewardType: "points", rewardStatus: reward, capital, costNote: "", timeMinutes: String(minutes),
    startsOn: "", deadlineLocal: i % 3 === 0 ? "2026-12-20T12:00" : "", tzOffset: "+00:00",
    status: reward === "distributed" ? "closed" : "open", startUrl: "", steps: [],
  }];
  return {
    id: `demo-${i}`, slug: `demo-${i}`, name: `${name} (Demo)`, logoUrl: "", chain,
    rewardStatus: reward === "confirmed" ? "confirmed" : reward === "potential" ? "potential" : "none",
    summary: "Fictional demo project used to preview the layout. Not a real opportunity.",
    capital, timeMinutes: minutes, deadline: "", officialUrl: "https://example.com", riskNote: "",
    sponsored: i === 3, verifiedOn: "2026-12-05", campaigns, category, tags: [], raised: "",
    projectStatus: projectStatus(campaigns), createdOn: i < 3 ? "2026-12-04" : "2026-11-10",
    statusChangedOn: `2026-12-0${(i % 5) + 1}`, featured: i === 0,
  };
});
