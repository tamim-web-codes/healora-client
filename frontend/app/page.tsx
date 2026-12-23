import { Banner } from "@/components/banner"
import { HomeDepartments } from "@/components/home-departments"
import { FeaturedDoctors } from "@/components/featured-doctors"
import { HowHealoraWorks } from "@/components/how-healora-works"
import { CareQuality } from "@/components/care-quality"

export default function Page() {
  return (
    <main>
      <Banner />
      <HomeDepartments />
      <FeaturedDoctors />
      <HowHealoraWorks />
      <CareQuality />
    </main>
  )
}
