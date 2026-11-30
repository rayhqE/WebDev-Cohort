import React from "react";
import Link from "next/link";
import Image from "next/image";
const page = () => {
  return (
    <>
      <div>About US PAGEEEE</div>
      <Link href={"/contact"}>Go to contact</Link>
      <Link href={"/products/43"}>Go to Product</Link>
      <Image
        src="https://assets.chaicode.com/hero/white-1.webp"
        width={200}
        height={200}
        alt="Picture of the author"
      />
    </>
  );
};

export default page;
