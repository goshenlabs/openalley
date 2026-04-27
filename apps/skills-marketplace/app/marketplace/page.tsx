import { MarketplaceGrid } from "@openalley/ui/components/marketplace/marketplace-grid";
import { marketplaceSkills } from "@openalley/data/skills";

export default function MarketplacePage() {
  return <MarketplaceGrid skills={marketplaceSkills} />;
}
