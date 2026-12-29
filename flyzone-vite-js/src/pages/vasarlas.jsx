import { usePageTitle } from "@/lib/title";
import { Catalog } from "@/components/Catalog";
import { PageBanner } from "@/components/Header";
import { images } from "@/lib/data";


export default function Buy() {
  usePageTitle("Eladó repülőgépek és helikopterek – FlyZone");
  return <><PageBanner eyebrow="Vásárlás" title="Eladó légi járművek" image={images.main} /><Catalog mode="buy" /></>;
}
