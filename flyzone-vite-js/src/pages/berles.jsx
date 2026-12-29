import { usePageTitle } from "@/lib/title";
import { Catalog } from "@/components/Catalog";
import { PageBanner } from "@/components/Header";
import { images } from "@/lib/data";


export default function Rent() {
  usePageTitle("Légi jármű bérlés – FlyZone");
  return <><PageBanner eyebrow="Bérlés" title="Válaszd ki a gépet, mi adjuk mellé a pilótát" image={images.heli} /><Catalog mode="rent" /></>;
}
