import Image from "next/image";
import { Button } from "./components/Button";

export default async function Home() {
  const res = await fetch(
    "https://prod-main-api-704464-00tre1p1erm.compute.instacloud-edge.com/api/v1/public/randomusers/user/random",
  );
  const data = await res.json();
  console.log(data);
  return (
    <>
      <div className="text-3xl font-bold">Hello World</div>
      <p>
        Lorem ipsum, dolor sit amet consectetur adipisicing elit. Veritatis
        deleniti ipsa voluptatum minus nobis numquam aut aliquam, itaque sint
        adipisci.
      </p>
      <Button />
    </>
  );
}
