"use client";
import React, { useEffect } from "react";

const ClintPage = () => {
  const [data, setData] = React.useState(null);
  useEffect(() => {
    async function fetchData() {
      const res = await fetch("https://prod-main-api-704464-00tre1p1erm.compute.instacloud-edge.com/api/v1/public/randomusers/user/random",
      );
      const data = await res.json();
      console.log(data);
      setData(data);
    }
    fetchData();
  }, []);

  return (
    <div>
      <button onClick={() => alert("Hello World")}>Click Me</button>
    </div>
  );
};

export default ClintPage;
