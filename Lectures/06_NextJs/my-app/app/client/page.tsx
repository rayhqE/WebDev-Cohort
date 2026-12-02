"use client";
import React, { useEffect, useState } from "react";

const ClintPage = () => {
  const [data, setData] = useState(null);
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(
          "https://prod-main-api-704464-00tre1p1erm.compute.instacloud-edge.com/api/v1/public/randomusers/user/random",
        );
        const data = await res.json();
        console.log(data);
        setData(data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    }
    fetchData();
  }, []);

  return (
    <div>
      <button onClick={() => alert("Hello World")}>Click Me</button>
      {/* @ts-ignore */}
      <p>{data ? data.data.name.first : "Loading..."}</p>
    </div>
  );
};

export default ClintPage;
