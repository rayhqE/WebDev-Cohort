import React from "react";

const DynamicSlugPage = async ({
  params,
}: {
  params: Promise<{ catagory: string; slug: string }>;
}) => {
  const { catagory, slug } = await params;
  return (
    <div>
      DynamicSlugPage: {catagory} - {slug}
    </div>
  );
};

export default DynamicSlugPage;
